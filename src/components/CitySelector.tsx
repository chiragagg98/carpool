"use client";

import { useEffect, useMemo, useState } from "react";

// Only Delhi is open during the pilot. The rest are shown so the picker
// reads as a real city selector, but they're explicitly marked unavailable
// rather than implying a launch date we haven't committed to.
const CITIES: { name: string; icon: string; available: boolean }[] = [
  { name: "Delhi", icon: "🏛️", available: true },
  { name: "Gurgaon", icon: "🏙️", available: false },
  { name: "Noida", icon: "🌆", available: false },
  { name: "Faridabad", icon: "🏘️", available: false },
  { name: "Ghaziabad", icon: "🏢", available: false },
  { name: "Mumbai", icon: "🌊", available: false },
  { name: "Bangalore", icon: "🌳", available: false },
  { name: "Pune", icon: "⛰️", available: false },
];

export function CitySelector({ city = "Delhi" }: { city?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(
    () =>
      CITIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())),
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
        className="flex items-center gap-1.5 text-sm font-medium text-gray-400 transition hover:text-ink"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
        {city}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-3 w-3"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[10vh] backdrop-blur-sm"
          onClick={close}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl animate-fade-up overflow-hidden rounded-2xl shadow-lift"
          >
            {/* Dark panel: title + search */}
            <div className="bg-[#0b0b0b] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-ink">Select your city</h2>
                  <p className="mt-1 text-sm text-gray-400">
                    CarPool is live in <span className="text-brand">1 city</span> during
                    the pilot
                  </p>
                </div>
                <button
                  onClick={close}
                  aria-label="Close"
                  className="text-xl leading-none text-gray-400 transition hover:text-ink"
                >
                  ✕
                </button>
              </div>

              <div className="relative mt-5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city"
                  className="w-full rounded-xl bg-white py-3.5 pl-11 pr-4 text-sm text-neutral-900 outline-none ring-2 ring-transparent transition placeholder:text-neutral-400 focus:ring-brand"
                />
              </div>
            </div>

            {/* Light panel: city tiles */}
            <div className="max-h-[46vh] overflow-y-auto bg-[#f5f5f5] p-6">
              <p className="text-sm font-semibold text-neutral-900">Popular cities</p>

              {filtered.length === 0 ? (
                <p className="mt-4 text-sm text-neutral-500">
                  No city matches &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {filtered.map((c) => (
                    <button
                      key={c.name}
                      onClick={c.available ? close : undefined}
                      disabled={!c.available}
                      title={c.available ? undefined : "Not open yet"}
                      className={`group flex flex-col items-center gap-2 text-center ${
                        c.available ? "cursor-pointer" : "cursor-not-allowed"
                      }`}
                    >
                      <span
                        className={`relative flex h-20 w-full items-center justify-center overflow-hidden rounded-xl text-3xl transition ${
                          c.available
                            ? "bg-gradient-to-br from-brand/25 to-brand/5 ring-2 ring-brand"
                            : "bg-neutral-200 opacity-50 grayscale"
                        }`}
                      >
                        {c.icon}
                        {!c.available && (
                          <span className="absolute bottom-1 right-1 rounded-full bg-neutral-900/80 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">
                            Soon
                          </span>
                        )}
                      </span>
                      <span
                        className={`text-sm ${
                          c.available
                            ? "font-semibold text-neutral-900"
                            : "text-neutral-400"
                        }`}
                      >
                        {c.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <p className="mt-5 border-t border-neutral-300 pt-4 text-xs leading-relaxed text-neutral-500">
                Only Delhi is open right now. We&apos;ll add more cities once the
                pilot proves out with local dealerships.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
