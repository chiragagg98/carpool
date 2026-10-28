"use client";

import { useMemo, useState } from "react";
import { formatINR } from "@/lib/format";

const TENURES = [12, 24, 36, 48, 60, 84];

/**
 * Standard reducing-balance EMI, per spec §4:
 *   EMI = P·r·(1+r)^n / ((1+r)^n − 1)
 * with r the monthly rate. The zero-rate case is a plain division —
 * the formula is 0/0 there.
 */
function emiFor(principal: number, annualRate: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 1200;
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
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="text-sm font-bold">{label}</span>
        <span className="tabular text-[15px] font-extrabold">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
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
    <div className="card p-7">
      <h2 className="mb-1 text-[22px]">EMI calculator</h2>
      <p className="mb-6 text-sm text-muted">
        Estimate your monthly payment on the pooled price.
      </p>

      <div className="flex flex-wrap gap-7">
        <div className="flex min-w-0 flex-[999_1_320px] flex-col gap-[22px]">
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
            max={18}
            step={0.1}
            display={`${rate.toFixed(1)} %`}
            onChange={setRate}
          />

          <div>
            <span className="mb-2.5 block text-sm font-bold">Tenure (months)</span>
            <div className="flex gap-2">
              {TENURES.map((t) => (
                <button
                  key={t}
                  onClick={() => setMonths(t)}
                  aria-pressed={months === t}
                  className={`mseg flex-1 ${months === t ? "mseg-on" : ""}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="min-w-[220px] flex-[1_1_240px]">
          <div className="flex h-full flex-col justify-center rounded-[18px] bg-dark p-6 text-white">
            <p className="mb-1.5 text-[13px] font-semibold text-muted-dark">
              Your monthly EMI
            </p>
            <p className="tabular mb-5 text-[34px] font-extrabold tracking-[-0.02em] text-brand-bright">
              {formatINR(emi)}
              <span className="text-[15px] font-semibold text-muted-dark">/mo</span>
            </p>

            <dl className="text-[13px]">
              {([
                ["Principal", loanAmount],
                ["Total interest", totalInterest],
                ["Total payable", totalPayable],
              ] as const).map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-3 border-t border-dark-line py-[9px]"
                >
                  <dt className="text-muted-dark">{label}</dt>
                  <dd className="tabular font-bold">{formatINR(value)}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 text-[11px] leading-relaxed text-dim">
              Indicative only. Your actual rate depends on the lender and your
              credit profile — Covo doesn&apos;t arrange financing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
