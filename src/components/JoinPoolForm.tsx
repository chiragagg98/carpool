"use client";

import { useActionState } from "react";
import { joinPool, type JoinPoolState } from "@/app/(site)/cars/[id]/actions";
import { SubmitButton } from "@/components/SubmitButton";

const initialState: JoinPoolState = { error: null };

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-ink-soft bg-black px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-gray-500 focus:border-brand/60 focus:bg-surface-hover";

function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <label className="text-sm font-medium text-ink">{children}</label>
      {hint && <span className="text-xs text-gray-500">{hint}</span>}
    </div>
  );
}

/** Segmented yes/no — faster to answer than a dropdown on mobile. */
function YesNo({ name, label }: { name: string; label: string }) {
  return (
    <div>
      <Label hint="optional">{label}</Label>
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        {(["yes", "no"] as const).map((v) => (
          <label
            key={v}
            className="group cursor-pointer rounded-xl border border-ink-soft bg-black px-3 py-2.5 text-center text-sm text-gray-400 transition has-[:checked]:border-brand has-[:checked]:bg-brand-light has-[:checked]:text-brand-dark hover:border-gray-500"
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
  heading = "Pledge your interest",
}: {
  carModelId: string;
  cities: { id: string; name: string }[];
  months: { value: string; label: string }[];
  isLoggedIn: boolean;
  referredBy?: string;
  heading?: string;
}) {
  const [state, formAction] = useActionState(joinPool, initialState);

  if (!isLoggedIn) {
    return (
      <div className="rounded-2xl border border-ink-soft bg-surface p-6 text-center shadow-elevate">
        <h3 className="text-lg font-semibold text-ink">Pledge your interest</h3>
        <p className="mt-1.5 text-sm text-gray-400">
          Log in to join a pool for this car. Pledging is free.
        </p>
        <a
          href="/login"
          className="mt-5 inline-block rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-text transition hover:-translate-y-0.5 hover:bg-cta-hover"
        >
          Log in to pledge
        </a>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate"
    >
      <h3 className="text-lg font-semibold text-ink">{heading}</h3>
      <p className="mt-1 text-sm text-gray-400">
        Free, and you can withdraw any time before confirming.
      </p>

      <input type="hidden" name="carModelId" value={carModelId} />
      {referredBy && <input type="hidden" name="referredBy" value={referredBy} />}

      <div className="mt-6 flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>City</Label>
            <select
              name="cityId"
              required
              defaultValue={cities[0]?.id}
              className={fieldClass}
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-gray-500">Pilot is Delhi-only for now.</p>
          </div>

          <div>
            <Label>When are you buying?</Label>
            <select name="targetMonth" required className={fieldClass}>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-gray-500">
              You&apos;re pooled with buyers for this month.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <YesNo name="needsFinancing" label="Need financing?" />
          <YesNo name="hasExchange" label="Exchanging an old car?" />
        </div>

        <div>
          <Label hint="optional">Area PIN code</Label>
          <input
            name="pincode"
            inputMode="numeric"
            maxLength={6}
            pattern="[1-9][0-9]{5}"
            placeholder="110001"
            className={fieldClass}
          />
          <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
            Helps us match you to the nearest dealership. We don&apos;t ask for
            your full address unless you accept an offer.
          </p>
        </div>

        {/* Knowing what a buyer was already quoted is direct leverage when we
            negotiate the pool price. */}
        <div className="rounded-xl border border-ink-soft bg-black/50 p-4">
          <Label hint="optional">Already have a dealer quote?</Label>
          <p className="mt-1 text-xs text-gray-500">
            Share it and we&apos;ll push the pool below it.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center rounded-xl border border-ink-soft bg-black focus-within:border-brand/60">
              <span className="pl-3.5 text-sm text-gray-400">₹</span>
              <input
                name="currentQuote"
                inputMode="numeric"
                placeholder="12,50,000"
                className="w-full bg-transparent px-2.5 py-2.5 text-sm text-ink outline-none placeholder:text-gray-500"
              />
            </div>
            <input
              name="currentQuoteDealer"
              placeholder="Dealer name"
              className="rounded-xl border border-ink-soft bg-black px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-gray-500 focus:border-brand/60"
            />
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-xs text-gray-500">
            <span aria-hidden="true">🔒</span>
            Only the CarPool team sees this. Never shared with dealers.
          </p>
        </div>

        <div>
          <Label hint="optional">Anything else?</Label>
          <textarea
            name="budgetNotes"
            rows={2}
            placeholder="Preferred colour, must-have features…"
            className={fieldClass}
          />
        </div>
      </div>

      {state.error && <p className="mt-4 text-sm text-red-400">{state.error}</p>}

      <div className="mt-6">
        <SubmitButton>Pledge interest</SubmitButton>
      </div>
    </form>
  );
}
