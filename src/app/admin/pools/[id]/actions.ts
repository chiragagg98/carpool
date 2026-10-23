"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

const schema = z.object({
  poolId: z.string().uuid(),
  status: z.enum([
    "collecting",
    "threshold_reached",
    "negotiating",
    "deal_secured",
    "completed",
    "cancelled",
  ]),
  discountPercent: z.coerce.number().min(0).max(100).optional().or(z.literal("")),
  finalPrice: z.coerce.number().min(0).optional().or(z.literal("")),
  deadline: z.string().optional(),
});

export type UpdatePoolState = { error: string | null; success?: boolean };

export async function updatePool(
  _prevState: UpdatePoolState,
  formData: FormData
): Promise<UpdatePoolState> {
  await requireAdmin();

  const parsed = schema.safeParse({
    poolId: formData.get("poolId"),
    status: formData.get("status"),
    discountPercent: formData.get("discountPercent") || "",
    finalPrice: formData.get("finalPrice") || "",
    deadline: formData.get("deadline") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("pools")
    .update({
      status: parsed.data.status,
      discount_percent: parsed.data.discountPercent === "" ? null : parsed.data.discountPercent,
      final_price: parsed.data.finalPrice === "" ? null : parsed.data.finalPrice,
      deadline: parsed.data.deadline || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.poolId);

  if (error) return { error: error.message };

  revalidatePath(`/admin/pools/${parsed.data.poolId}`);
  revalidatePath("/admin/pools");
  revalidatePath(`/pools/${parsed.data.poolId}`);
  return { error: null, success: true };
}
