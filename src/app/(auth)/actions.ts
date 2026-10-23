"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, NOT_CONFIGURED_MESSAGE } from "@/lib/supabase/config";

const signupSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export type FormState = {
  error: string | null;
  // Set when the account was created but Supabase withheld a session
  // because "Confirm email" is on. The UI shows a check-your-inbox screen
  // rather than bouncing the user to /login with no explanation.
  awaitingConfirmation?: { email: string };
};

export async function signup(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED_MESSAGE };

  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName, phone: parsed.data.phone } },
  });

  if (error) return { error: error.message };

  // With email confirmation enabled, signUp succeeds but returns no session.
  // Tell the user to go check their inbox instead of silently failing.
  if (!data.session) {
    return { error: null, awaitingConfirmation: { email: parsed.data.email } };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

// Lets someone re-trigger the confirmation email if the first one didn't
// arrive, without having to create the account again.
export async function resendConfirmation(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED_MESSAGE };

  const email = formData.get("email");
  if (typeof email !== "string" || !email) return { error: "Missing email" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email });

  if (error) return { error: error.message, awaitingConfirmation: { email } };
  return { error: null, awaitingConfirmation: { email } };
}

export async function login(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED_MESSAGE };

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    // Distinguish "you haven't verified yet" from "wrong password" —
    // otherwise an unconfirmed buyer keeps retrying a correct password.
    if (/confirm/i.test(error.message)) {
      return {
        error: null,
        awaitingConfirmation: { email: parsed.data.email },
      };
    }
    return { error: "Invalid email or password" };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logout() {
  if (!isSupabaseConfigured()) redirect("/");

  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
