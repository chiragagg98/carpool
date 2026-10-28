"use client";

import { useActionState } from "react";
import { joinPool, type JoinPoolState } from "@/app/(site)/cars/[id]/actions";
import { SubmitButton } from "@/components/SubmitButton";

const initialState: JoinPoolState = { error: null };

function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <label className="lbl mb-0">{children}</label>
      {hint && <span className="text-[11px] text-muted-dark">{hint}</span>}
    </div>
  );
}

/** Segmented yes/no — faster to answer than a dropdown on mobile. */
function YesNo({ name, label }: { name: string; label: string }) {
  return (
    <div>
      <Label hint="optional">{label}</Label>
      <div className="mt-[7px] grid grid-cols-2 gap-2">
        {(["yes", "no"] as const).map((v) => (
          <label
            key={v}
            className="mseg cursor-pointer has-[:checked]:border-brand has-[:checked]:bg-brand-tint has-[:checked]:text-brand-hover"
          >
            <input type="radio" name={name} value={v} className="sr-only" />
            {v === "yes" ? "Yes" : "No"}
          </label>
        ))}
      </div>
    </div>
  );
}

export function JoinPoolForm({
  carModelId,
  cities,
  months,
  isLoggedIn,
  referredBy,
}: {
  carModelId: string;
  cities: { id: string; name: string }[];
  months: { value: string; label: string }[];
  isLoggedIn: boolean;
  referredBy?: string;
}) {
  const [state, formAction] = useActionState(joinPool, initialState);

  if (!isLoggedIn) {
    return (
      <div className="px-7 py-10 text-center">
        <p className="text-[17px] font-bold">Log in to pledge</p>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted">
          Pledging is free and takes a minute. You&apos;ll come straight back
          here.
        </p>
        <a href="/login" className="btn btn-dark mt-6">
          Log in or sign up →
        </a>
      </div>
    );
  }

  return (
    <form action={formAction} className="px-6 pb-7 pt-6 md:px-[26px]">
      <input type="hidden" name="carModelId" value={carModelId} />
      {referredBy && <input type="hidden" name="referredBy" value={referredBy} />}

      <div className="flex flex-col gap-4">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <Label>City</Label>
            <select
              name="cityId"
              required
              defaultValue={cities[0]?.id}
              className="field mt-[7px]"
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label hint="optional">Area PIN code</Label>
            <input
              name="pincode"
              inputMode="numeric"
              maxLength={6}
              pattern="[1-9][0-9]{5}"
              placeholder="110001"
              className="field mt-[7px]"
            />
          </div>
        </div>

        <div>
          <Label>When do you want to buy?</Label>
          {/* Spec §4: the current month is never selectable — the window is
              generated from today, not hardcoded. */}
          <p className="-mt-0.5 mb-2.5 text-xs text-muted">
            Pledges open for the next 6 months — the current month isn&apos;t
            available.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {months.map((m, i) => (
              <label
                key={m.value}
                className="mseg cursor-pointer has-[:checked]:border-brand has-[:checked]:bg-brand-tint has-[:checked]:text-brand-hover"
              >
                <input
                  type="radio"
                  name="targetMonth"
                  value={m.value}
                  defaultChecked={i === 0}
                  required
                  className="sr-only"
                />
                {m.label}
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <YesNo name="needsFinancing" label="Need financing?" />
          <YesNo name="hasExchange" label="Exchanging an old car?" />
        </div>

        <div>
          <Label hint="optional">Anything else?</Label>
          <textarea
            name="budgetNotes"
            rows={2}
            placeholder="Preferred colour, must-have features…"
            className="field mt-[7px]"
          />
        </div>
      </div>

      {state.error && (
        <p className="mt-4 text-sm font-semibold text-red-600">{state.error}</p>
      )}

      <div className="mt-6">
        <SubmitButton>Confirm pledge — free</SubmitButton>
      </div>
      <p className="mt-2.5 text-center text-xs leading-relaxed text-muted">
        No payment now. You can withdraw anytime before the deal closes. By
        pledging you agree to Covo&apos;s{" "}
        <a href="/terms" className="font-bold">
          Terms
        </a>
        .
      </p>
    </form>
  );
}
