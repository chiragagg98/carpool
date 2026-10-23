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
            <Link href="/signup" className="font-medium text-ink underline underline-offset-4">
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
      title="Create your account"
      subtitle="Pledge interest in a car and we'll keep you posted as your pool fills up."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-ink underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <form action={formAction} className="flex flex-col gap-5">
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
          <div className="flex items-center rounded-xl border border-ink-soft bg-black transition focus-within:border-brand/60">
            <span className="border-r border-ink-soft py-2.5 pl-3.5 pr-3 text-sm text-gray-400">
              +91
            </span>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              pattern="[6-9]\d{9}"
              maxLength={10}
              required
              placeholder="98765 43210"
              className="w-full bg-transparent px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-gray-500"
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

        {state.error && <p className="text-sm text-red-400">{state.error}</p>}

        <SubmitButton>Create account</SubmitButton>
      </form>
    </AuthShell>
  );
}
