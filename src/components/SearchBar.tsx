"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/format";
import type { RecommendedPool } from "@/lib/data";

type SearchResult = {
  id: string;
  brand: string;
  model: string;
  variant: string;
  image_url: string | null;
  base_price: number;
};

function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Header search. Collapsed it's the dark pill from spec §3; clicking opens
 * a dropdown of recommended pools (not articles), which swaps to live
 * results once there's a query.
 */
export function SearchBar({
  recommended = [],
  fullWidth = false,
}: {
  recommended?: RecommendedPool[];
  fullWidth?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  const open = () => {
    setIsOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const showEmpty = isSearching && results.length === 0;

  return (
    <div ref={containerRef} className={`relative ${fullWidth ? "w-full" : ""}`}>
      <button
        onClick={open}
        className={`searchbar ${fullWidth ? "w-full" : "w-[240px] lg:w-[280px]"}`}
      >
        <SearchIcon className="h-4 w-4 shrink-0" />
        Search for cars…
      </button>

      {isOpen && (
        <div
          className={`absolute top-full z-[75] mt-2 animate-fade-up overflow-hidden rounded-[18px] border border-dark-line-2 bg-dark-3 shadow-drop ${
            fullWidth ? "inset-x-0" : "right-0 w-[420px] max-w-[calc(100vw-40px)]"
          }`}
        >
          <div className="flex items-center gap-2.5 border-b border-[#26282E] px-[18px] py-4">
            <SearchIcon className="h-4 w-4 shrink-0 text-muted-dark" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Honda City, Creta, Nexon…"
              className="flex-1 border-none bg-transparent text-[15px] text-white outline-none placeholder:text-muted-dark"
            />
          </div>

          <p className="px-[18px] pb-1.5 pt-4 text-xs font-bold uppercase tracking-[0.06em] text-dim">
            {isSearching ? "Matching cars" : "Recommended pools"}
          </p>

          <div className="max-h-[50vh] overflow-y-auto px-2 pb-2.5">
            {showEmpty ? (
              <p className="px-3 py-3 text-sm text-muted-dark">
                No cars match &ldquo;{query}&rdquo;.
              </p>
            ) : isSearching ? (
              results.map((car) => (
                <Link
                  key={car.id}
                  href={`/cars/${car.id}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3.5 rounded-xl p-[11px] text-white transition hover:bg-[#1C1E22]"
                >
                  <span className="carbox-dark h-[34px] w-[46px] shrink-0 rounded-lg" />
                  <span className="min-w-0 flex-1 truncate text-[15px] font-bold">
                    {car.brand} {car.model} {car.variant}
                  </span>
                  <span className="tabular shrink-0 text-xs font-bold text-muted-dark">
                    {formatINR(car.base_price)}
                  </span>
                </Link>
              ))
            ) : recommended.length === 0 ? (
              <p className="px-3 py-3 text-sm text-muted-dark">
                No cars in the catalogue yet.
              </p>
            ) : (
              recommended.map((item) => (
                <Link
                  key={item.id}
                  href={`/cars/${item.id}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3.5 rounded-xl p-[11px] text-white transition hover:bg-[#1C1E22]"
                >
                  <span className="carbox-dark h-[34px] w-[46px] shrink-0 rounded-lg" />
                  <span className="min-w-0 flex-1 truncate text-[15px] font-bold">
                    {item.name}
                  </span>
                  <span
                    className={`tabular shrink-0 text-xs font-bold ${
                      item.percentFull !== null && item.percentFull >= 60
                        ? "text-brand"
                        : "text-muted-dark"
                    }`}
                  >
                    {item.percentFull !== null
                      ? `${item.percentFull}% full`
                      : "No pool yet"}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
