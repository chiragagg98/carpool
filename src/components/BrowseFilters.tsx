"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

type Option = { value: string; label: string };

/**
 * Filters live in the URL, so a filtered grid is shareable, survives a
 * refresh, and the server does the querying. Each control just rewrites
 * the query string.
 */
function useSetParam() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  return (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("show"); // a new filter resets pagination
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
}

function Dropdown({
  name,
  label,
  options,
}: {
  name: string;
  label: string;
  options: Option[];
}) {
  const params = useSearchParams();
  const setParam = useSetParam();
  const current = params.get(name) ?? "";
  const active = current !== "";

  return (
    <div className="relative">
      <select
        aria-label={label}
        value={current}
        onChange={(e) => setParam(name, e.target.value || null)}
        className={`fdrop appearance-none pr-10 ${
          active ? "border-brand bg-brand-tint text-brand-700" : ""
        }`}
      >
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 ${
          active ? "text-brand-700" : "text-muted-dark"
        }`}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

export function BrowseFilters({
  bodyTypes,
  fuelTypes,
  transmissions,
  seats,
  budgets,
}: {
  bodyTypes: string[];
  fuelTypes: string[];
  transmissions: string[];
  seats: number[];
  budgets: readonly Option[];
}) {
  const params = useSearchParams();
  const setParam = useSetParam();
  const activeBody = params.get("body");

  const opts = (vals: string[]) => vals.map((v) => ({ value: v, label: v }));

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        {bodyTypes.length > 0 && (
          <Dropdown name="body" label="Body type" options={opts(bodyTypes)} />
        )}
        <Dropdown name="budget" label="Budget" options={[...budgets]} />
        {fuelTypes.length > 0 && (
          <Dropdown name="fuel" label="Fuel type" options={opts(fuelTypes)} />
        )}
        {/* Only rendered once cars actually carry these specs. */}
        {transmissions.length > 0 && (
          <Dropdown
            name="transmission"
            label="Transmission"
            options={opts(transmissions)}
          />
        )}
        {seats.length > 0 && (
          <Dropdown
            name="seating"
            label="Seating"
            options={seats.map((s) => ({ value: String(s), label: `${s} seater` }))}
          />
        )}

        <div className="ml-auto">
          <Dropdown
            name="sort"
            label="Sort: Closest to target"
            options={[
              { value: "joined", label: "Sort: Most joined" },
              { value: "price-asc", label: "Sort: Price low to high" },
              { value: "price-desc", label: "Sort: Price high to low" },
            ]}
          />
        </div>
      </div>

      {bodyTypes.length > 0 && (
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setParam("body", null)}
            className={`chipf ${!activeBody ? "chipf-on" : ""}`}
          >
            All cars
          </button>
          {bodyTypes.map((b) => (
            <button
              key={b}
              onClick={() => setParam("body", activeBody === b ? null : b)}
              className={`chipf ${activeBody === b ? "chipf-on" : ""}`}
            >
              {b}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

/** "Load more" as a link so the grid works without JavaScript too. */
export function LoadMore({ nextCount }: { nextCount: number }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const next = new URLSearchParams(params.toString());
  next.set("show", String(nextCount));

  return (
    <a
      href={`${pathname}?${next.toString()}`}
      className="btn btn-outline px-10 py-4"
    >
      Load more cars
    </a>
  );
}
