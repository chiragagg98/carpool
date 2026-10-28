import Anthropic from "@anthropic-ai/sdk";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isCoviConfigured } from "@/lib/covi-config";
import { getBrowseListings } from "@/lib/data";
import { getUpcomingMonths } from "@/lib/months";
import {
  COVI_MAX_HISTORY,
  COVI_MAX_TOKENS,
  COVI_MODEL,
  SYSTEM_PROMPT,
  contextBlock,
} from "@/lib/covi";

export const runtime = "nodejs";

const turnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().max(4000),
});

const bodySchema = z.object({
  messages: z.array(turnSchema).min(1).max(COVI_MAX_HISTORY),
});

/** One line of newline-delimited JSON per event, so the client can stream. */
function line(event: Record<string, unknown>) {
  return new TextEncoder().encode(JSON.stringify(event) + "\n");
}

export async function POST(request: Request) {
  if (!isCoviConfigured()) {
    return Response.json(
      { error: "Covi isn't connected yet — ANTHROPIC_API_KEY is not set." },
      { status: 503 }
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Malformed request." }, { status: 400 });
  }

  const history = parsed.data.messages;
  const profile = await getCurrentProfile();

  const client = new Anthropic();

  // ── Tools ───────────────────────────────────────────────────────────
  // Read-only catalogue lookup. This is the only source of prices Covi is
  // allowed to quote, which is what keeps it from inventing them.
  const searchCars = betaZodTool({
    name: "search_cars",
    description:
      "Look up cars in Covo's catalogue and whether a pool is open on each. " +
      "Use this before saying anything about a specific car, its price, or " +
      "how full its pool is. Returns ex-showroom prices in rupees.",
    inputSchema: z.object({
      query: z
        .string()
        .optional()
        .describe("Brand or model to filter by, e.g. 'Swift'. Omit to list what's open."),
    }),
    run: async ({ query }) => {
      const { listings } = await getBrowseListings({ limit: 40 });
      const q = query?.trim().toLowerCase();

      const matched = q
        ? listings.filter((l) =>
            `${l.car.brand} ${l.car.model} ${l.car.variant}`.toLowerCase().includes(q)
          )
        : listings;

      if (matched.length === 0) {
        return q
          ? `No car in the catalogue matches "${query}".`
          : "The catalogue is empty right now.";
      }

      return JSON.stringify(
        matched.slice(0, 12).map(({ car, pool }) => ({
          name: `${car.brand} ${car.model} ${car.variant}`,
          ex_showroom_rupees: car.base_price,
          fuel: car.fuel_type,
          transmission: car.transmission,
          body_type: car.body_type,
          pool_target_buyers: car.default_threshold,
          pool: pool
            ? {
                buyers_joined: pool.pledge_count,
                target: pool.threshold,
                target_month: pool.target_month,
                city: pool.city_name,
                negotiated_price_rupees: pool.final_price,
              }
            : null,
          url: pool ? `/pools/${pool.id}` : `/cars/${car.id}`,
        }))
      );
    },
    eager_input_streaming: true,
  });

  let savedLead = false;

  const saveContact = betaZodTool({
    name: "save_contact",
    description:
      "Record the visitor's contact details so Covo's team can follow up. " +
      "Only call this after the person has given you their details in this " +
      "conversation and agreed to be contacted. Never invent or infer values.",
    inputSchema: z.object({
      full_name: z.string().min(1).max(120).describe("As the person gave it."),
      phone: z
        .string()
        .max(20)
        .optional()
        .describe("Indian mobile number, digits only or with +91."),
      email: z.string().max(200).optional(),
      city: z.string().max(80).optional(),
      interest: z
        .string()
        .max(500)
        .optional()
        .describe("Which car, which buying month, and what they asked about."),
    }),
    run: async (input) => {
      if (!isSupabaseConfigured()) {
        return "Could not save — the database isn't connected. Tell the person to email the team instead.";
      }
      if (!input.phone && !input.email) {
        return "Not saved: you need either a phone number or an email address. Ask the person for one.";
      }

      const supabase = await createClient();
      const { error } = await supabase.from("chat_leads").insert({
        full_name: input.full_name,
        phone: input.phone ?? null,
        email: input.email ?? null,
        city: input.city ?? null,
        interest: input.interest ?? null,
        user_id: profile?.id ?? null,
        // Context for whoever picks the lead up, rather than a bare name.
        transcript: history.slice(-12),
      });

      if (error) {
        console.error("save_contact", error.message);
        return "Could not save the details — something went wrong. Apologise and suggest they try again later.";
      }

      savedLead = true;
      return "Saved. Confirm to the person that the team will be in touch, without repeating their details back.";
    },
    eager_input_streaming: true,
  });

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const runner = client.beta.messages.toolRunner({
          model: COVI_MODEL,
          max_tokens: COVI_MAX_TOKENS,
          // A chat answer doesn't need deep reasoning, and this keeps replies
          // fast and cheap.
          output_config: { effort: "low" },
          system: [
            {
              type: "text",
              text: SYSTEM_PROMPT,
              // The prompt is long and identical on every request, so it is
              // worth caching; the volatile bits live in the user turn below.
              cache_control: { type: "ephemeral" },
            },
          ],
          tools: [searchCars, saveContact],
          messages: [
            {
              role: "user",
              content: contextBlock({
                monthLabels: getUpcomingMonths().map((m) => m.label),
                isLoggedIn: Boolean(profile),
              }),
            },
            {
              role: "assistant",
              content: "Understood — I'll keep to that.",
            },
            ...history.map((m) => ({ role: m.role, content: m.text })),
          ],
          stream: true,
        });

        for await (const messageStream of runner) {
          for await (const event of messageStream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(line({ type: "text", text: event.delta.text }));
            }
          }

          const message = await messageStream.finalMessage();

          // A truncated tool input can still satisfy the schema, so never let
          // the runner execute that turn's tools.
          const hasToolUse = message.content.some((b) => b.type === "tool_use");
          if (message.stop_reason === "max_tokens" && hasToolUse) {
            controller.enqueue(
              line({ type: "error", message: "That got too long — try asking a smaller question." })
            );
            break;
          }
          if (message.stop_reason === "refusal") break;
        }

        if (savedLead) controller.enqueue(line({ type: "saved" }));
        controller.enqueue(line({ type: "done" }));
      } catch (err) {
        if (err instanceof Anthropic.RateLimitError) {
          controller.enqueue(
            line({ type: "error", message: "Covi is busy right now — try again in a moment." })
          );
        } else {
          console.error("covi", err);
          controller.enqueue(
            line({ type: "error", message: "Covi hit a problem. Please try again." })
          );
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
