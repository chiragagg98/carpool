"use client";

import { useMemo, useState } from "react";
import { formatINR } from "@/lib/format";

const TENURES = [12, 24, 36, 48, 60, 84];

/**
 * Standard reducing-balance EMI:
 *   EMI = P·r·(1+r)^n / ((1+r)^n − 1)
 * with r the monthly rate. The zero-rate case is a plain division —
 * the formula is 0/0 there.
 */
function emiFor(principal: number, annualRate: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  const growth = Math.pow(1 + r, months);
  return (principal * r * growth) / (growth - 1);
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="text-xs text-gray-500">{label}</label>
        <span className="tabular text-sm font-semibold text-ink">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="mt-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-ink-soft accent-[#0fa457]"
      />
    </div>
  );
}

export function EmiCalculator({ price }: { price: number }) {
  // Sensible Indian defaults: ~10% down, 60 months, typical new-car rate.
  const [downPayment, setDownPayment] = useState(Math.round(price * 0.1));
  const [rate, setRate] = useState(8.5);
  const [months, setMonths] = useState(60);

  const loanAmount = Math.max(0, price - downPayment);

  const { emi, totalInterest, totalPayable } = useMemo(() => {
    const e = emiFor(loanAmount, rate, months);
    const payable = e * months;
    return {
      emi: Math.round(e),
      totalInterest: Math.round(payable - loanAmount),
      totalPayable: Math.round(payable),
    };
  }, [loanAmount, rate, months]);

  return (
    <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
      <h2 className="text-lg font-semibold text-ink">EMI calculator</h2>
      <p className="mt-1 text-sm text-gray-400">
        Estimate your monthly payment on the pooled price.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col gap-5">
          <Slider
            label="Loan amount"
            value={loanAmount}
            min={0}
            max={price}
            step={10000}
            display={formatINR(loanAmount)}
            onChange={(v) => setDownPayment(price - v)}
          />
          <Slider
            label="Down payment"
            value={downPayment}
            min={0}
            max={price}
            step={10000}
            display={formatINR(downPayment)}
            onChange={setDownPayment}
          />
          <Slider
            label="Interest rate"
            value={rate}
            min={6}
            max={16}
            step={0.1}
            display={`${rate.toFixed(1)} %`}
            onChange={setRate}
          />

          <div>
            <label className="text-xs text-gray-500">Tenure (months)</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {TENURES.map((t) => (
                <button
                  key={t}
                  onClick={() => setMonths(t)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                    months === t
                      ? "bg-brand-light text-brand-dark ring-1 ring-brand"
                      : "border border-ink-soft bg-surface text-gray-400 hover:text-ink"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="theme-dark rounded-xl p-5">
          <p className="text-xs text-gray-500">Your monthly EMI</p>
          <p className="tabular mt-1 text-3xl font-semibold text-brand">
            {formatINR(emi)}
            <span className="text-sm font-normal text-gray-500">/mo</span>
          </p>

          <dl className="mt-5 flex flex-col gap-2.5 border-t border-ink-soft pt-4 text-xs">
            {[
              ["Principal", loanAmount],
              ["Total interest", totalInterest],
              ["Total payable", totalPayable],
            ].map(([label, value]) => (
              <div key={label as string} className="flex justify-between gap-3">
                <dt className="text-gray-500">{label}</dt>
                <dd className="tabular font-medium text-ink">
                  {formatINR(value as number)}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-[11px] leading-relaxed text-gray-500">
            Indicative only. Your actual rate depends on the lender and your
            credit profile — CarPool doesn&apos;t arrange financing.
          </p>
        </div>
      </div>
    </div>
  );
}
