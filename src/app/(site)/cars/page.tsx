import Link from "next/link";
import { Suspense } from "react";
import { getBrowseListings, getBrowseFacets, BUDGET_BANDS } from "@/lib/data";
import { BrowseCarCard } from "@/components/BrowseCarCard";
import { BrowseFilters, LoadMore } from "@/components/BrowseFilters";
import { CarSilhouette } from "@/components/CarSilhouette";

const PAGE_SIZE = 6;

const BROWSE_FAQS = [
  {
    q: "How many buyers does a pool need?",
    a: "Each pool needs a minimum of 10 committed buyers for the same car in the same city and buying month. Once it fills, we open negotiations with dealerships.",
  },
  {
    q: "What does a “Save” figure mean?",
    a: "It's the difference between the ex-showroom price and the price we actually negotiated for that pool. It only appears once a deal has been secured — never as an estimate.",
  },
  {
    q: "Can I join more than one pool?",
    a: "Yes. Pledging is free and non-binding, so you can hold a place in several pools and withdraw from the ones you don't go ahead with.",
  },
  {
    q: "Which buying months can I choose?",
    a: "From next month up to six months ahead. The current month isn't available because there isn't enough time left to negotiate on your behalf.",
  },
];

export default async function CarsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const show = Math.max(PAGE_SIZE, Number(sp.show) || PAGE_SIZE);

  const [{ listings, total }, facets] = await Promise.all([
    getBrowseListings({
      body: sp.body,
      fuel: sp.fuel,
      transmission: sp.transmission,
      seating: sp.seating,
      budget: sp.budget,
      sort: sp.sort,
      limit: show,
    }),
    getBrowseFacets(),
  ]);

  const pooling = listings.filter((l) => l.pool).length;
  const isFiltered = Boolean(
    sp.body || sp.fuel || sp.transmission || sp.seating || sp.budget
  );

  return (
    <div className="theme-light">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <nav className="text-xs text-gray-500">
          <Link href="/" className="transition hover:text-ink">
            Home
          </Link>
          <span className="px-1.5">/</span>
          <span className="text-ink">Browse</span>
        </nav>

        <h1 className="mt-4 text-3xl font-semibold text-ink sm:text-4xl">
          Active pools in Delhi
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          {total === 0
            ? "The catalogue is being set up."
            : `${total} ${total === 1 ? "car" : "cars"} available${
                pooling > 0 ? `, ${pooling} currently pooling` : ""
              }. Join one before its target date to lock the group discount.`}
        </p>

        <div className="mt-6">
          <Suspense fallback={<div className="h-9" />}>
            <BrowseFilters
              bodyTypes={facets.bodyTypes}
              fuelTypes={facets.fuelTypes}
              transmissions={facets.transmissions}
              seats={facets.seats}
              budgets={BUDGET_BANDS}
            />
          </Suspense>
        </div>

        {listings.length === 0 ? (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-ink-soft bg-surface px-6 py-16 text-center shadow-elevate">
            <div className="flex h-20 w-28 items-center justify-center rounded-2xl bg-brand-light">
              <CarSilhouette className="h-10 w-auto text-brand" />
            </div>
            <h2 className="mt-6 text-lg font-semibold text-ink">
              {isFiltered ? "No cars match those filters" : "No cars listed yet"}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-400">
              {isFiltered
                ? "Try widening the budget or clearing a filter."
                : "We're lining up the first set of models for the Delhi pilot. Check back shortly."}
            </p>
            {isFiltered && (
              <Link
                href="/cars"
                className="mt-6 rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
              >
                Clear filters
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map(({ car, pool }) => (
                <BrowseCarCard key={car.id} car={car} pool={pool} />
              ))}
            </div>

            {total > listings.length && (
              <div className="mt-10 flex justify-center">
                <Suspense fallback={null}>
                  <LoadMore nextCount={show + PAGE_SIZE} />
                </Suspense>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Browsing FAQs ────────────────────────────────────── */}
      <section className="border-t border-ink-soft">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-2xl font-semibold text-ink sm:text-3xl">
              Browsing FAQs
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              How pools, pricing and timing work.
            </p>
            <Link
              href="/about"
              className="mt-5 inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              How it works →
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {BROWSE_FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-ink-soft bg-surface px-5 py-4 open:bg-surface-hover"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink marker:content-none">
                  {item.q}
                  <span className="shrink-0 text-gray-500 transition duration-300 group-open:rotate-45 group-open:text-brand">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-gray-400">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
