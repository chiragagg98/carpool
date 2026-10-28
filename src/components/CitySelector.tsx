"use client";

import { useEffect, useMemo, useState } from "react";

// Only Delhi NCR is open during the pilot (spec §4). The rest are shown so
// the picker reads as a real selector, but they're explicitly disabled
// rather than implying a launch date we haven't committed to.
const CITIES: { name: string; icon: string; available: boolean }[] = [
  { name: "Delhi NCR", icon: "🏛️", available: true },
  { name: "Mumbai", icon: "🌉", available: false },
  { name: "Bengaluru", icon: "🌆", available: false },
  { name: "Hyderabad", icon: "🕌", available: false },
  { name: "Pune", icon: "🏙️", available: false },
  { name: "Chennai", icon: "🏖️", available: false },
  { name: "Kolkata", icon: "🏗️", available: false },
  { name: "Jaipur", icon: "🏰", available: false },
];

export function CitySelector({ city = "Delhi NCR" }: { city?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(
    () =>
      CITIES.filter((c) =>
        c.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [query]
  );

  const close = () => {
    setIsOpen(false);
    setQuery("");
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-[7px] text-[15px] font-semibold text-on-dark transition hover:text-white"
      >
        {city} <span className="text-[11px] text-dim">▼</span>
      </button>

      {isOpen && (
        <div className="overlay items-start pt-[10vh]" onClick={close}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative h-fit w-[680px] max-w-full animate-fade-up overflow-hidden rounded-[22px] shadow-modal"
          >
            {/* Dark top: title, search, locate */}
            <div className="bg-dark px-7 pb-[22px] pt-[26px]">
              <div className="mb-1 flex items-start justify-between gap-4">
                <h3 className="text-2xl text-white">Select your city</h3>
                <button
                  onClick={close}
                  aria-label="Close"
                  className="text-[22px] leading-none text-muted-dark transition hover:text-white"
                >
                  ✕
                </button>
              </div>
              <p className="mb-[18px] text-sm text-muted-dark">
                Covo is live in{" "}
                <span className="font-bold text-brand">Delhi NCR</span> — more
                cities coming soon
              </p>
              <div className="flex items-center gap-2.5 rounded-xl bg-white px-4 py-3.5">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4 shrink-0">
                  <circle cx="11" cy="11" r="7" stroke="#5C6168" strokeWidth="2" />
                  <path d="M20 20l-3-3" stroke="#5C6168" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city"
                  className="flex-1 border-none bg-transparent text-[15px] text-ink outline-none placeholder:text-muted-dark"
                />
              </div>
            </div>

            {/* Light bottom: the grid */}
            <div className="max-h-[46vh] overflow-y-auto bg-white px-7 pb-7 pt-6">
              <p className="mb-[18px] text-sm font-extrabold">Popular cities</p>

              {filtered.length === 0 ? (
                <p className="text-sm text-muted">
                  No city matches &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-4 sm:grid-cols-4">
                  {filtered.map((c) =>
                    c.available ? (
                      <button
                        key={c.name}
                        onClick={close}
                        className="text-center"
                      >
                        <div className="mb-2 flex h-[66px] items-center justify-center rounded-[14px] border-2 border-brand bg-gradient-to-br from-brand-tint to-[#D6F0E2] text-2xl">
                          {c.icon}
                        </div>
                        <span className="text-[13px] font-extrabold text-ink">
                          {c.name}
                        </span>
                      </button>
                    ) : (
                      <div key={c.name} className="text-center opacity-50">
                        <div className="mb-2 flex h-[66px] items-center justify-center rounded-[14px] bg-[#F2F3F5] text-2xl">
                          {c.icon}
                        </div>
                        <span className="text-[13px] font-bold text-muted">
                          {c.name}
                        </span>
                        <p className="text-[10px] font-bold text-muted-dark">
                          Coming soon
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
