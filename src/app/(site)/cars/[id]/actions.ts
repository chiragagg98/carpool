"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, NOT_CONFIGURED_MESSAGE } from "@/lib/supabase/config";
import { isSelectableMonth } from "@/lib/months";

const joinSchema = z.object({
  carModelId: z.string().uuid(),
  cityId: z.string().uuid(),
  // Must be a future month within the 6-month window. join_pool enforces
  // this too, since the RPC is reachable directly with the anon key.
  targetMonth: z
    .string()
    .regex(/^\d{4}-\d{2}-01$/)
    .refine(isSelectableMonth, "Pick a month from next month onwards"),
  budgetNotes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v ? v : undefined)),
  referredBy: z.string().uuid().optional(),

  // Mirrors the CHECK constraints in 0004_pledge_details.sql so a bad value
  // is caught with a friendly message rather than a Postgres error.
  needsFinancing: z.enum(["yes", "no"]).optional(),
  hasExchange: z.enum(["yes", "no"]).optional(),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit PIN code")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export type JoinPoolState = { error: string | null };

const toBool = (v?: "yes" | "no") => (v === undefined ? null : v === "yes");

export async function joinPool(
  _prevState: JoinPoolState,
  formData: FormData
): Promise<JoinPoolState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED_MESSAGE };

  const parsed = joinSchema.safeParse({
    carModelId: formData.get("carModelId"),
    cityId: formData.get("cityId"),
    targetMonth: formData.get("targetMonth"),
    budgetNotes: formData.get("budgetNotes") || undefined,
    referredBy: formData.get("referredBy") || undefined,
    needsFinancing: formData.get("needsFinancing") || undefined,
    hasExchange: formData.get("hasExchange") || undefined,
    pincode: formData.get("pincode") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login`);

  const { data: poolId, error } = await supabase.rpc("join_pool", {
    p_car_model_id: parsed.data.carModelId,
    p_city_id: parsed.data.cityId,
    p_target_month: parsed.data.targetMonth,
    p_budget_notes: parsed.data.budgetNotes ?? null,
    p_referred_by_user_id: parsed.data.referredBy ?? null,
    p_needs_financing: toBool(parsed.data.needsFinancing),
    p_has_exchange: toBool(parsed.data.hasExchange),
    p_pincode: parsed.data.pincode ?? null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/cars");
  revalidatePath("/dashboard");
  redirect(`/pools/${poolId}`);
}
