"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { login, type FormState } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";
import { AuthShell, Field, inputClass } from "@/components/AuthShell";
import { CheckInbox } from "@/components/CheckInbox";

const initialState: FormState = { error: null };

export default function LoginPage() {
  const [state, formAction] = useActionState(login, initialState);

  // They tried to log in but haven't verified their address yet.
  if (state.awaitingConfirmation) {
    return (
      <AuthShell
        title="Confirm your email first"
        subtitle="Your account exists, but the email address hasn't been verified yet."
        footer={
          <>
            Need a different account?{" "}
            <Link href="/signup" className="font-bold text-ink">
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
          <Link href="/signup" className="font-bold text-ink">
            Create an account
          </Link>
        </>
      }
    >
      {/* Reads the query string, so it needs its own boundary — the rest of
          this page prerenders fine without one. */}
      <Suspense fallback={null}>
        <ExpiredLinkNotice />
      </Suspense>

      <form action={formAction} className="flex flex-col gap-[18px]">
        <Field label="Email">
          <input id="email" name="email" type="email" required className={inputClass} />
        </Field>

        <Field label="Password">
          <input id="password" name="password" type="password" required className={inputClass} />
        </Field>

        {state.error && <p className="text-sm font-semibold text-red-600">{state.error}</p>}

        <SubmitButton variant="dark">Log in →</SubmitButton>
      </form>
    </AuthShell>
  );
}

function ExpiredLinkNotice() {
  const notice = useSearchParams().get("notice");
  if (notice !== "link-invalid") return null;

  return (
    <p className="mb-5 rounded-xl bg-brand-tint p-3.5 text-[13px] leading-relaxed text-brand-700">
      That confirmation link has expired or was already used. Log in below, or
      sign up again to get a fresh one.
    </p>
  );
}
