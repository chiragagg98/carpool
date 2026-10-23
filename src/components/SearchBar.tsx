"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/format";
import { CarSilhouette } from "@/components/CarSilhouette";

type SearchResult = {
  id: string;
  brand: string;
  model: string;
  variant: string;
  image_url: string | null;
  base_price: number;
};

export function SearchBar({ recommended = [] }: { recommended?: SearchResult[] }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isSearching = query.trim().length >= 2;

  useEffect(() => {
    if (!isSearching) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing stale results when the query is cleared
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      const res = await fetch(`/api/search-cars?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.results ?? []);
    }, 250);

    return () => clearTimeout(timeout);
  }, [query, isSearching]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Before the user types we surface the curated list; after, live results.
  const shown = isSearching ? results : recommended;
  const heading = isSearching ? "Matching cars" : "Recommended cars";
  const showPanel = isOpen && shown.length > 0;
  const showEmpty = isOpen && isSearching && results.length === 0;

  return (
    <div
      ref={containerRef}
      className={`relative transition-[width] duration-300 ease-out ${
        isOpen ? "w-96" : "w-72"
      }`}
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsOpen(true)}
        placeholder="Search for cars..."
        className="w-full rounded-full border border-ink-soft bg-surface py-2.5 pl-5 pr-11 text-sm text-ink outline-none transition placeholder:text-gray-500 focus:border-brand/50 focus:bg-surface-hover"
      />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>

      {(showPanel || showEmpty) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[26rem] animate-fade-up overflow-hidden overflow-y-auto rounded-2xl border border-ink-soft bg-surface shadow-lift">
          {showEmpty ? (
            <p className="px-4 py-4 text-sm text-gray-400">
              No cars match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <>
              <p className="px-4 pb-1.5 pt-3.5 text-[11px] font-medium uppercase tracking-[0.1em] text-gray-500">
                {heading}
              </p>
              {shown.map((car) => (
                <Link
                  key={car.id}
                  href={`/cars/${car.id}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 border-b border-ink-softer px-4 py-3 text-sm transition last:border-0 hover:bg-surface-hover"
                >
                  <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink-soft bg-black">
                    {car.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={car.image_url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <CarSilhouette className="h-5 w-auto text-gray-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">
                      {car.brand} {car.model}{" "}
                      <span className="font-normal text-gray-400">{car.variant}</span>
                    </p>
                    <p className="tabular text-xs text-gray-500">
                      From {formatINR(car.base_price)}
                    </p>
                  </div>
                </Link>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
