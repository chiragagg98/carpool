"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { isSupabaseConfigured, NOT_CONFIGURED_MESSAGE } from "@/lib/supabase/config";

export type RoleState = { error: string | null; success: string | null };

const schema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["admin", "user"]),
  // Typing the email is the deliberate friction: a mis-click can't grant
  // access to every buyer's phone number and dealer quotes.
  confirmEmail: z.string().trim().min(1, "Type the email to confirm"),
});

export async function setUserRole(
  _prev: RoleState,
  formData: FormData
): Promise<RoleState> {
  const me = await requireAdmin();
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED_MESSAGE, success: null };

  const parsed = schema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
    confirmEmail: formData.get("confirmEmail"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, success: null };
  }

  const { userId, role, confirmEmail } = parsed.data;

  if (userId === me.id) {
    return { error: "You cannot change your own role.", success: null };
  }

  const supabase = await createClient();

  const { data: target } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", userId)
    .single();

  if (!target) return { error: "User not found.", success: null };

  if (target.email?.toLowerCase() !== confirmEmail.toLowerCase()) {
    return {
      error: "That email doesn't match this user. Nothing was changed.",
      success: null,
    };
  }

  if (target.role === role) {
    return { error: `Already ${role}.`, success: null };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", userId);

  // The database triggers are the real enforcement (last-admin, self-change);
  // surface their message rather than a generic failure.
  if (error) return { error: error.message, success: null };

  revalidatePath("/admin/users");
  revalidatePath("/admin/audit");

  return {
    error: null,
    success:
      role === "admin"
        ? `${target.email} is now an admin.`
        : `Admin access removed from ${target.email}.`,
  };
}
