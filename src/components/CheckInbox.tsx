"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resendConfirmation, type FormState } from "@/app/(site)/(auth)/actions";

const initialState: FormState = { error: null };

export function CheckInbox({ email }: { email: string }) {
  const [state, formAction, isPending] = useActionState(
    resendConfirmation,
    initialState
  );

  return (
    <div className="text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand/15 to-brand/5 text-brand ring-1 ring-brand/15">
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

      <h2 className="mt-5 text-xl font-semibold text-ink">Check your inbox</h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-400">
        We sent a confirmation link to{" "}
        <span className="font-medium text-ink">{email}</span>. Click it to
        verify your email and finish setting up your account.
      </p>
      <p className="mt-3 text-xs leading-relaxed text-gray-500">
        We verify emails so that when your pool secures a deal, we can actually
        reach you about it.
      </p>

      <form action={formAction} className="mt-6">
        <input type="hidden" name="email" value={email} />
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl border border-ink-soft px-4 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand disabled:opacity-50"
        >
          {isPending ? "Sending…" : "Resend confirmation email"}
        </button>
      </form>

      {state.error ? (
        <p className="mt-3 text-sm text-red-400">{state.error}</p>
      ) : state.awaitingConfirmation ? (
        <p className="mt-3 text-sm text-brand">Sent — check your inbox again.</p>
      ) : null}

      <p className="mt-6 text-sm text-gray-400">
        Already confirmed?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  );
}
