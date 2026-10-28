"use client";

import { useEffect, useState } from "react";
import { JoinPoolForm } from "@/components/JoinPoolForm";

/**
 * The pledge modal from design/screens/car-detail.html: a sticky dark
 * header over the form, with the pool's current state called out at the
 * top so the buyer sees what they're joining.
 */
export function PledgeModal({
  carModelId,
  carName,
  carSpecs,
  cities,
  months,
  isLoggedIn,
  poolNote,
  savingNote,
}: {
  carModelId: string;
  carName: string;
  carSpecs: string;
  cities: { id: string; name: string }[];
  months: { value: string; label: string }[];
  isLoggedIn: boolean;
  /** e.g. "Pool at 80% · 2 spots left" — omitted when no pool exists yet. */
  poolNote?: string;
  savingNote?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // A modal that scrolls its own body shouldn't leave the page scrolling too.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-green mb-3 w-full py-4 text-base"
      >
        Pledge interest — it&apos;s free
      </button>

      {isOpen && (
        <div className="overlay items-start sm:items-center" onClick={() => setIsOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="card relative my-auto max-h-[90vh] w-[520px] max-w-full animate-fade-up overflow-y-auto p-0 text-left"
          >
            <div className="sticky top-0 z-[2] bg-dark px-[26px] py-[22px] text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-[21px] text-white">Pledge interest</h3>
                  <p className="mt-0.5 truncate text-[13px] text-muted-dark">
                    {carName}
                    {carSpecs && ` · ${carSpecs}`}
                  </p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                  className="shrink-0 text-[22px] leading-none text-muted-dark transition hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            {(poolNote || savingNote) && (
              <div className="mx-6 mt-6 flex items-center justify-between gap-3 rounded-[14px] bg-brand-tint px-4 py-3.5 md:mx-[26px]">
                {poolNote && (
                  <span className="text-[13px] font-bold text-brand-700">
                    {poolNote}
                  </span>
                )}
                {savingNote && (
                  <span className="tabular text-[13px] font-extrabold text-brand-700">
                    {savingNote}
                  </span>
                )}
              </div>
            )}

            <JoinPoolForm
              carModelId={carModelId}
              cities={cities}
              months={months}
              isLoggedIn={isLoggedIn}
            />
          </div>
        </div>
      )}
    </>
  );
}
