import Link from "next/link";
import { Suspense } from "react";
import { getBrowseListings, getBrowseFacets, BUDGET_BANDS } from "@/lib/data";
import { BrowseCarCard } from "@/components/BrowseCarCard";
import { BrowseFilters, LoadMore } from "@/components/BrowseFilters";
import { Accordion, type QA } from "@/components/Accordion";
import { CarSilhouette } from "@/components/CarSilhouette";

const PAGE_SIZE = 6;

const BROWSE_FAQS: QA[] = [
  {
    q: "How many buyers does a pool need?",
    a: "Each pool needs a minimum of 10 committed buyers for the same car in the same city and buying month. Once it fills, we open negotiations with authorised dealers.",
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
    <>
      {/* ── Page header + filter bar ─────────────────────── */}
      <section className="border-b border-[#EEF0F2] bg-bg">
        <div className="wrap pt-11">
          <p className="mb-2.5 text-[13px] font-bold text-muted">
            <Link href="/" className="text-muted transition hover:text-ink">
              Home
            </Link>
            <span className="px-2">/</span>
            Browse
          </p>

          <h1 className="mb-2.5 text-[30px] md:text-[40px]">
            Active pools in Delhi NCR
          </h1>
          <p className="text-[17px] text-muted md:text-lg">
            {total === 0
              ? "The catalogue is being set up."
              : `${total} ${total === 1 ? "car" : "cars"} available${
                  pooling > 0 ? `, ${pooling} currently pooling` : ""
                }. Join one before its target date to lock the group discount.`}
          </p>

          <div className="flex flex-col gap-[22px] pb-[26px] pt-6">
            <Suspense fallback={<div className="h-[50px]" />}>
              <BrowseFilters
                bodyTypes={facets.bodyTypes}
                fuelTypes={facets.fuelTypes}
                transmissions={facets.transmissions}
                seats={facets.seats}
                budgets={BUDGET_BANDS}
              />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ── Grid ─────────────────────────────────────────── */}
      <section className="bg-surface pb-16 pt-9">
        <div className="wrap">
          {listings.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-16 text-center">
              <div className="carbox flex h-20 w-28 items-center justify-center rounded-2xl text-brand">
                <CarSilhouette className="w-16" />
              </div>
              <h2 className="mt-6 text-lg">
                {isFiltered ? "No cars match those filters" : "No cars listed yet"}
              </h2>
              <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted">
                {isFiltered
                  ? "Try widening the budget or clearing a filter."
                  : "We're lining up the first set of models for the Delhi pilot. Check back shortly."}
              </p>
              {isFiltered && (
                <Link href="/cars" className="btn btn-dark mt-6">
                  Clear filters
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="stagger grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {listings.map(({ car, pool }) => (
                  <BrowseCarCard key={car.id} car={car} pool={pool} />
                ))}
              </div>

              {total > listings.length && (
                <div className="mt-12 text-center">
                  <Suspense fallback={null}>
                    <LoadMore nextCount={show + PAGE_SIZE} />
                  </Suspense>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ── Browsing FAQs ────────────────────────────────── */}
      <section id="faq" className="scroll-mt-20 bg-bg py-20">
        <div className="wrap flex flex-wrap gap-14">
          <div className="flex-[1_1_300px]">
            <h2 className="mb-3.5 text-[28px] md:text-[38px]">Browsing FAQs</h2>
            <p className="mb-6 text-[17px] leading-[1.6] text-muted">
              How pools, pricing and timing work.
            </p>
            <Link href="/about#contact" className="btn btn-green">
              Contact support →
            </Link>
          </div>
          <div className="min-w-0 flex-[999_1_460px]">
            <Accordion items={BROWSE_FAQS} />
          </div>
        </div>
      </section>
    </>
  );
}
