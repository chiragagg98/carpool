"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export function BrowseCarsMenu({
  brands,
  bodyTypes,
}: {
  brands: string[];
  bodyTypes: string[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hover opens the panel, but a short grace period on leave keeps it from
  // snapping shut while the pointer crosses the gap to the panel.
  const open = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setIsOpen(true);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setIsOpen(false), 140);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Nothing to show until the catalogue has data — fall back to a plain link.
  if (brands.length === 0 && bodyTypes.length === 0) {
    return (
      <Link href="/cars" className="text-ink transition hover:text-brand">
        Browse cars
      </Link>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={open}
      onMouseLeave={scheduleClose}
    >
      <button
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="flex items-center gap-1.5 text-ink transition hover:text-brand"
      >
        Browse cars
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`h-3 w-3 transition duration-200 ${isOpen ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-1/2 top-full z-50 w-[min(90vw,560px)] -translate-x-1/2 pt-4">
          <div className="animate-fade-up rounded-2xl border border-ink-soft bg-surface p-5 shadow-lift">
            {brands.length > 0 && (
              <>
                <p className="text-xs font-medium uppercase tracking-[0.1em] text-gray-500">
                  Cars by brand
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {brands.map((brand) => (
                    <Link
                      key={brand}
                      href={`/cars?brand=${encodeURIComponent(brand)}`}
                      onClick={() => setIsOpen(false)}
                      className="flex flex-col items-center gap-2 rounded-xl border border-ink-soft bg-black px-2 py-3 text-center transition hover:border-brand/40 hover:bg-surface-hover"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-hover text-sm font-semibold text-gray-400">
                        {brand.charAt(0)}
                      </span>
                      <span className="text-xs font-medium leading-tight text-ink">
                        {brand}
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}

            {bodyTypes.length > 0 && (
              <>
                <p className="mt-5 text-xs font-medium uppercase tracking-[0.1em] text-gray-500">
                  Cars by body type
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {bodyTypes.map((body) => (
                    <Link
                      key={body}
                      href={`/cars?body=${encodeURIComponent(body)}`}
                      onClick={() => setIsOpen(false)}
                      className="rounded-full border border-ink-soft bg-black px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-brand/40 hover:bg-surface-hover"
                    >
                      {body}
                    </Link>
                  ))}
                </div>
              </>
            )}

            <Link
              href="/cars"
              onClick={() => setIsOpen(false)}
              className="mt-5 flex items-center justify-between border-t border-ink-softer pt-4 text-sm font-medium text-brand transition hover:text-brand-dark"
            >
              View all cars
              <span>→</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
