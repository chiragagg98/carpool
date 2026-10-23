"use client";

import { useEffect, useState } from "react";

const SEEN_KEY = "carpool_how_it_works_seen";

const STEPS = [
  {
    step: "1",
    title: "Pledge your interest",
    body: "Pick a car, your city, and the month you want to buy. No payment required.",
  },
  {
    step: "2",
    title: "The pool fills up",
    body: "When enough buyers pledge for the same car in the same month, the pool hits its threshold.",
  },
  {
    step: "3",
    title: "We negotiate, you save",
    body: "We take the pool to the dealership for a bulk discount, then pass it on to everyone who joined.",
  },
];

export function HowItWorksModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem(SEEN_KEY)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from sessionStorage on mount
      setIsOpen(true);
    }
  }, []);

  const close = () => {
    sessionStorage.setItem(SEEN_KEY, "1");
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      onClick={close}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-2xl border border-ink-soft bg-surface p-6 shadow-xl shadow-black/50"
      >
        <button
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 text-gray-400 hover:text-ink"
        >
          ✕
        </button>

        <span className="inline-block rounded-full bg-brand-light px-3 py-1 text-xs font-medium text-brand-dark">
          Pilot live in Delhi
        </span>
        <h2 className="mt-3 text-xl font-semibold text-ink">How CarPool works</h2>

        <div className="mt-5 flex flex-col gap-4">
          {STEPS.map((item) => (
            <div key={item.step} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cta text-xs font-semibold text-cta-text">
                {item.step}
              </span>
              <div>
                <h3 className="font-medium text-ink">{item.title}</h3>
                <p className="mt-0.5 text-sm text-gray-400">{item.body}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={close}
          className="mt-6 w-full rounded-lg bg-cta px-4 py-3 text-sm font-medium text-cta-text hover:bg-cta-hover"
        >
          Got it, let&apos;s go
        </button>
      </div>
    </div>
  );
}
