"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { login, type FormState } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";
import { AuthShell, Field, inputClass } from "@/components/AuthShell";
import { CheckInbox } from "@/components/CheckInbox";

const initialState: FormState = { error: null };

export default function LoginPage() {
  const [state, formAction] = useActionState(login, initialState);
  const notice = useSearchParams().get("notice");

  // They tried to log in but haven't verified their address yet.
  if (state.awaitingConfirmation) {
    return (
      <AuthShell
        title="Confirm your email first"
        subtitle="Your account exists, but the email address hasn't been verified yet."
        footer={
          <>
            Need a different account?{" "}
            <Link href="/signup" className="font-medium text-ink underline underline-offset-4">
              Sign up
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
      title="Welcome back"
      subtitle="Log in to check on your pools and track where your discount stands."
      footer={
        <>
          New here?{" "}
          <Link href="/signup" className="font-medium text-ink underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      {notice === "link-invalid" && (
        <p className="mb-5 rounded-xl border border-ink-soft bg-black p-3 text-sm leading-relaxed text-gray-400">
          That confirmation link has expired or was already used. Log in below,
          or sign up again to get a fresh one.
        </p>
      )}

      <form action={formAction} className="flex flex-col gap-5">
        <Field label="Email">
          <input id="email" name="email" type="email" required className={inputClass} />
        </Field>

        <Field label="Password">
          <input id="password" name="password" type="password" required className={inputClass} />
        </Field>

        {state.error && <p className="text-sm text-red-400">{state.error}</p>}

        <SubmitButton>Log in</SubmitButton>
      </form>
    </AuthShell>
  );
}
