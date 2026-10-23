"use client";

import { useState } from "react";
import Link from "next/link";
import type { Database } from "@/types/database";
import { formatINR } from "@/lib/format";
import { CarSilhouette } from "@/components/CarSilhouette";

type CarModel = Database["public"]["Tables"]["car_models"]["Row"];

export type ModelGroup = {
  key: string;
  brand: string;
  model: string;
  bodyType: string | null;
  imageUrl: string | null;
  minPrice: number;
  maxPrice: number;
  fuelTypes: string[];
  variants: CarModel[];
};

export function ModelCard({ group }: { group: ModelGroup }) {
  const [isOpen, setIsOpen] = useState(false);
  const count = group.variants.length;
  const single = count === 1;

  // With one variant there's nothing to choose — go straight to it.
  const soleHref = single ? `/cars/${group.variants[0].id}` : undefined;

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-soft bg-surface shadow-elevate transition duration-300 hover:border-brand/40">
      <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-b from-surface-hover to-surface">
        <div className="pointer-events-none absolute inset-x-0 -top-16 h-40 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.07),transparent_70%)]" />
        {group.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={group.imageUrl}
            alt={`${group.brand} ${group.model}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <CarSilhouette className="relative h-20 w-auto text-gray-500" />
        )}
        {!single && (
          <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-gray-300 ring-1 ring-ink-soft backdrop-blur-sm">
            {count} variants
          </span>
        )}
      </div>

      <div className="border-t border-ink-softer p-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-gray-500">
          {group.brand}
          {group.bodyType ? ` · ${group.bodyType}` : ""}
        </p>
        <h3 className="mt-1.5 text-lg font-semibold text-ink">{group.model}</h3>
        <p className="mt-1 text-sm text-gray-500">{group.fuelTypes.join(" · ")}</p>

        <div className="mt-4">
          <p className="text-[11px] uppercase tracking-[0.08em] text-gray-500">From</p>
          <p className="tabular text-lg font-semibold text-ink">
            {formatINR(group.minPrice)}
            {!single && group.maxPrice !== group.minPrice && (
              <span className="text-sm font-normal text-gray-500">
                {" – "}
                {formatINR(group.maxPrice)}
              </span>
            )}
          </p>
        </div>

        {single ? (
          <Link
            href={soleHref!}
            className="mt-5 block rounded-xl bg-cta px-4 py-3 text-center text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
          >
            Pledge for this car
          </Link>
        ) : (
          <>
            <button
              onClick={() => setIsOpen((v) => !v)}
              aria-expanded={isOpen}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-cta px-4 py-3 text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
            >
              {isOpen ? "Hide variants" : "Select your variant"}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={`h-3.5 w-3.5 transition duration-300 ${isOpen ? "rotate-180" : ""}`}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {/* Expands in place and scrolls — no modal to dismiss. */}
            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="max-h-64 overflow-y-auto rounded-xl border border-ink-soft bg-black">
                  {group.variants.map((v) => (
                    <Link
                      key={v.id}
                      href={`/cars/${v.id}`}
                      className="flex items-center justify-between gap-3 border-b border-ink-softer px-4 py-3 transition last:border-0 hover:bg-surface-hover"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">{v.variant}</p>
                        <p className="truncate text-xs text-gray-500">
                          {[v.fuel_type, v.body_type].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="tabular text-sm font-medium text-ink">
                          {formatINR(v.base_price)}
                        </p>
                        <p className="text-xs text-brand">Pledge →</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
