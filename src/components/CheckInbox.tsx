"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resendConfirmation, type FormState } from "@/app/(auth)/actions";

const initialState: FormState = { error: null };

export function CheckInbox({ email }: { email: string }) {
  const [state, formAction, isPending] = useActionState(
    resendConfirmation,
    initialState
  );

  return (
    <div className="text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-6 w-6"
        >
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </svg>
      </div>

      <h2 className="mt-5 text-xl">Check your inbox</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        We sent a confirmation link to{" "}
        <span className="font-bold text-ink">{email}</span>. Click it to
        verify your email and finish setting up your account.
      </p>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        We verify emails so that when your pool secures a deal, we can actually
        reach you about it.
      </p>

      <form action={formAction} className="mt-6">
        <input type="hidden" name="email" value={email} />
        <button
          type="submit"
          disabled={isPending}
          className="btn btn-outline w-full"
        >
          {isPending ? "Sending…" : "Resend confirmation email"}
        </button>
      </form>

      {state.error ? (
        <p className="mt-3 text-sm font-semibold text-red-600">{state.error}</p>
      ) : state.awaitingConfirmation ? (
        <p className="mt-3 text-sm font-bold text-brand">Sent — check your inbox again.</p>
      ) : null}

      <p className="mt-6 text-sm text-muted">
        Already confirmed?{" "}
        <Link href="/login" className="font-bold text-ink">
          Log in
        </Link>
      </p>
    </div>
  );
}
