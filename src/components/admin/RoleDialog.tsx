"use client";

import { useActionState, useEffect, useState } from "react";
import { setUserRole, type RoleState } from "@/app/admin/users/actions";

const initialState: RoleState = { error: null, success: null };

type Target = { id: string; email: string | null; full_name: string | null };

export function RoleDialog({
  target,
  role,
  onClose,
}: {
  target: Target;
  role: "admin" | "user";
  onClose: () => void;
}) {
  const [state, formAction, isPending] = useActionState(setUserRole, initialState);
  const [typed, setTyped] = useState("");

  const granting = role === "admin";
  const matches = typed.trim().toLowerCase() === (target.email ?? "").toLowerCase();

  useEffect(() => {
    if (state.success) {
      const t = setTimeout(onClose, 1200);
      return () => clearTimeout(t);
    }
  }, [state.success, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md animate-fade-up rounded-2xl border border-ink-soft bg-surface p-6 shadow-lift"
      >
        <h2 className="text-lg font-semibold text-ink">
          {granting ? "Grant admin access" : "Remove admin access"}
        </h2>
        <p className="mt-1.5 text-sm text-gray-400">
          {target.full_name ?? "This user"} ·{" "}
          <span className="text-ink">{target.email}</span>
        </p>

        {granting && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5">
            <p className="text-xs font-medium text-amber-400">
              An admin can see every buyer&apos;s details
            </p>
            <p className="mt-1 text-xs leading-relaxed text-gray-400">
              Full name, email, phone number, PIN code, and the dealer quotes
              buyers shared in confidence — across every pool. Only grant this
              to people on your team.
            </p>
          </div>
        )}

        <form action={formAction} className="mt-5">
          <input type="hidden" name="userId" value={target.id} />
          <input type="hidden" name="role" value={role} />

          <label className="text-sm font-medium text-ink">
            Type <span className="text-brand">{target.email}</span> to confirm
          </label>
          <input
            name="confirmEmail"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            placeholder={target.email ?? ""}
            className="mt-1.5 w-full rounded-xl border border-ink-soft bg-black px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-gray-500 focus:border-brand/60"
          />

          {state.error && <p className="mt-3 text-sm text-red-400">{state.error}</p>}
          {state.success && <p className="mt-3 text-sm text-brand">{state.success}</p>}

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-ink-soft px-4 py-2.5 text-sm font-medium text-gray-400 transition hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!matches || isPending || Boolean(state.success)}
              className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                granting
                  ? "bg-cta text-cta-text hover:bg-cta-hover"
                  : "bg-red-500/90 text-white hover:bg-red-500"
              }`}
            >
              {isPending ? "Saving…" : granting ? "Grant admin" : "Remove admin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function RoleButton({
  target,
  role,
  label,
  disabled,
  disabledReason,
}: {
  target: Target;
  role: "admin" | "user";
  label: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const [open, setOpen] = useState(false);

  if (disabled) {
    return (
      <span
        title={disabledReason}
        className="cursor-not-allowed rounded-lg px-3 py-1.5 text-xs text-gray-600"
      >
        {disabledReason}
      </span>
    );
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
          role === "admin"
            ? "border border-ink-soft text-gray-400 hover:border-brand hover:text-brand"
            : "border border-ink-soft text-gray-400 hover:border-red-500/60 hover:text-red-400"
        }`}
      >
        {label}
      </button>
      {open && (
        <RoleDialog target={target} role={role} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
