"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signup, type FormState } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";
import { AuthShell, Field, inputClass } from "@/components/AuthShell";
import { CheckInbox } from "@/components/CheckInbox";

const initialState: FormState = { error: null };

export default function SignupPage() {
  const [state, formAction] = useActionState(signup, initialState);

  // Account created, but Supabase is holding the session until the address
  // is verified — swap the form for instructions rather than silently
  // dropping the user on /login.
  if (state.awaitingConfirmation) {
    return (
      <AuthShell
        title="One more step"
        subtitle="Your account is created — just confirm your email address."
        footer={
          <>
            Wrong address?{" "}
            <Link href="/signup" className="font-bold text-ink">
              Start over
            </Link>
          </>
        }
      >
        <CheckInbox email={state.awaitingConfirmation.email} />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your free account"
      subtitle="Pledge interest in a car and we'll keep you posted as your pool fills up."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-ink">
            Log in
          </Link>
        </>
      }
    >
      <form action={formAction} className="flex flex-col gap-[18px]">
        <Field label="Full name">
          <input id="fullName" name="fullName" type="text" required className={inputClass} />
        </Field>

        <Field label="Email">
          <input id="email" name="email" type="email" required className={inputClass} />
        </Field>

        <Field
          label="Phone number"
          hint="We never share your contact details with the dealership until you accept an offer."
        >
          <div className="flex gap-2.5">
            <div className="flex items-center rounded-xl border border-line-strong bg-surface px-4 text-[15px] font-bold">
              +91
            </div>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              pattern="[6-9]\d{9}"
              maxLength={10}
              required
              placeholder="98765 43210"
              className="field flex-1"
            />
          </div>
        </Field>

        <Field label="Password" hint="At least 8 characters.">
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            className={inputClass}
          />
        </Field>

        {state.error && <p className="text-sm font-semibold text-red-600">{state.error}</p>}

        <SubmitButton variant="dark">Create account →</SubmitButton>
      </form>
    </AuthShell>
  );
}
