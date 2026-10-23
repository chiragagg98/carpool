"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, NOT_CONFIGURED_MESSAGE } from "@/lib/supabase/config";
import type { PledgeStatus } from "@/types/database";

const schema = z.object({
  poolId: z.string().uuid(),
});

async function setMyPledgeStatus(poolId: string, status: PledgeStatus) {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED_MESSAGE };

  const parsed = schema.safeParse({ poolId });
  if (!parsed.success) return { error: "Invalid pool" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "You must be logged in" };

  const { error } = await supabase
    .from("pledges")
    .update({ status })
    .eq("pool_id", poolId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath(`/pools/${poolId}`);
  revalidatePath("/dashboard");
  return { error: null };
}

export async function withdrawPledge(poolId: string) {
  return setMyPledgeStatus(poolId, "withdrawn");
}

export async function confirmPledge(poolId: string) {
  return setMyPledgeStatus(poolId, "confirmed");
}
