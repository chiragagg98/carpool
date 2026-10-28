import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getCarModel,
  getActiveCities,
  getPoolsForCarModel,
  getBrowseListings,
} from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { getUpcomingMonths } from "@/lib/months";
import { formatINR, formatMonth } from "@/lib/format";
import { PledgeModal } from "@/components/PledgeModal";
import { Accordion, type QA } from "@/components/Accordion";
import { CarSilhouette } from "@/components/CarSilhouette";
import { EmiCalculator } from "@/components/EmiCalculator";

const SECTIONS = [
  { id: "specs", label: "Specifications" },
  { id: "pool", label: "How the pool works" },
  { id: "emi", label: "EMI calculator" },
  { id: "promise", label: "The Covo promise" },
  { id: "faq", label: "FAQs" },
  { id: "similar", label: "Similar cars" },
];

const PROMISE = [
  {
    title: "Your money stays with you",
    body: "You pay the dealer directly, like always. Pledging is free — we never hold your money.",
  },
  {
    title: "Withdraw anytime",
    body: "Change your mind before the deal closes and leave with zero penalty.",
  },
  {
    title: "Authorised dealers only",
    body: "We negotiate solely with authorised dealerships — no grey-market surprises.",
  },
  {
    title: "No spam calls",
    body: "Your number isn't shared with any dealer until you accept an offer.",
  },
];

const STEPS = [
  { n: "1", t: "Pledge free", b: "No payment, no deposit — just your intent." },
  { n: "2", t: "The pool fills", b: "We unlock the group discount at the target." },
  { n: "3", t: "Confirm & save", b: "Pay the dealer directly at the agreed price." },
];

function inLakh(amount: number) {
  return `₹${(amount / 100000).toFixed(2)}L`;
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [car, cities, pools, profile] = await Promise.all([
    getCarModel(id),
    getActiveCities(),
    getPoolsForCarModel(id),
    getCurrentProfile(),
  ]);

  if (!car) notFound();

  const months = getUpcomingMonths();
  const pool = pools[0] ?? null;

  const { listings } = await getBrowseListings({ limit: 5 });
  const similar = listings.filter((l) => l.car.id !== car.id).slice(0, 4);

  const pct =
    pool && pool.threshold > 0
      ? Math.min(100, Math.round((pool.pledge_count / pool.threshold) * 100))
      : 0;
  const spotsLeft = pool ? Math.max(0, pool.threshold - pool.pledge_count) : null;

  // The mockup's struck-through price and "Est. pool saving ~₹72,000" are
  // illustrative. These render only where a pool carries a real negotiated
  // price, never as an estimate.
  const saving =
    pool && typeof pool.final_price === "number" && pool.final_price < pool.base_price
      ? pool.base_price - pool.final_price
      : null;

  // Only the specs this car actually carries. The mockup also shows engine
  // cc, ARAI mileage and an NCAP rating; we hold none of those.
  const specs = [
    car.fuel_type && { label: "Fuel type", value: car.fuel_type },
    car.transmission && { label: "Transmission", value: car.transmission },
    car.body_type && { label: "Body type", value: car.body_type },
    car.seating && { label: "Seating", value: `${car.seating} seater` },
    { label: "Ex-showroom", value: formatINR(car.base_price) },
    { label: "Pool target", value: `${car.default_threshold} buyers` },
  ].filter(Boolean) as { label: string; value: string }[];

  const carName = `${car.brand} ${car.model} ${car.variant}`;
  const carSpecs = [car.fuel_type, car.transmission].filter(Boolean).join(" · ");

  const faqs: QA[] = [
    {
      q: `How big is the discount on the ${car.model}?`,
      a: `It depends on what we can negotiate once the pool reaches ${car.default_threshold} buyers. We don't publish an estimate before a deal exists — the exact figure is confirmed in writing before you commit.`,
    },
    {
      q: "Which months can I pledge for?",
      a: "From next month up to six months ahead. The current month isn't available because there isn't enough time left to negotiate.",
    },
    {
      q: `What if the pool doesn't reach ${car.default_threshold} in time?`,
      a: "Nothing happens and you lose nothing. The pool stays open and keeps collecting pledges, and you can withdraw whenever you like.",
    },
    {
      q: "Can I choose my colour and variant?",
      a: "The variant is fixed per pool, since that's what we negotiate on. Add your colour preference in the notes when you pledge and we'll pass it on.",
    },
    {
      q: "Do I pay Covo anything?",
      a: "No. Pledging is free and you pay the dealership directly for the car itself.",
    },
  ];

  return (
    <>
      {/* ── Section tabs, continuing the dark nav ────────── */}
      <div className="bg-dark" style={{ borderTop: "1px solid #16171B" }}>
        <div className="wrap flex gap-3 overflow-x-auto py-3">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="tab">
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <section className="pb-16 pt-[34px]">
        <div className="wrap">
          <p className="mb-[22px] text-[13px] font-bold text-muted">
            <Link href="/" className="text-muted transition hover:text-ink">
              Home
            </Link>
            <span className="px-2">/</span>
            <Link href="/cars" className="text-muted transition hover:text-ink">
              Browse
            </Link>
            <span className="px-2">/</span>
            {carName}
          </p>

          <div className="flex flex-wrap items-start gap-8">
            {/* ── Left column ───────────────────────────── */}
            <div className="order-2 min-w-0 flex-[999_1_540px] lg:order-1">
              <div className="card mb-5 overflow-hidden">
                <div className="carbox flex h-[260px] items-center justify-center text-brand sm:h-[340px] lg:h-[400px]">
                  {pool && (
                    <span className="pill absolute left-[18px] top-[18px] bg-brand-tint text-brand">
                      {pool.pledge_count >= pool.threshold
                        ? "Ready to negotiate"
                        : "Pool filling now"}
                    </span>
                  )}
                  {car.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={car.image_url}
                      alt={carName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <CarSilhouette className="w-[400px] max-w-[80%]" />
                  )}
                </div>
              </div>

              {/* Specifications */}
              <div id="specs" className="card mb-5 scroll-mt-24 p-7">
                <h2 className="mb-[18px] text-[22px]">Key specifications</h2>
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {specs.map((s) => (
                    <div key={s.label} className="spec">
                      <span className="text-xs font-semibold text-muted">
                        {s.label}
                      </span>
                      <span className="text-base font-extrabold">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* How this pool works */}
              <div id="pool" className="card mb-5 scroll-mt-24 p-7">
                <h2 className="mb-2 text-[22px]">How this pool works</h2>
                <p className="mb-[22px] text-[15px] leading-[1.65] text-muted">
                  This pool needs {car.default_threshold} committed buyers in
                  Delhi NCR for the same buying month. Once it fills, we
                  negotiate a bulk discount with authorised {car.brand} dealers
                  and share the final on-road price with everyone.
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  {STEPS.map((s) => (
                    <div key={s.n} className="rounded-2xl bg-surface p-5">
                      <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-[11px] bg-ink font-extrabold text-brand-bright">
                        {s.n}
                      </div>
                      <h4 className="mb-[5px] text-[15px]">
                        {s.n === "2" ? `Pool fills to ${car.default_threshold}` : s.t}
                      </h4>
                      <p className="text-[13px] leading-[1.5] text-muted">{s.b}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* EMI */}
              <div id="emi" className="mb-5 scroll-mt-24">
                <EmiCalculator price={pool?.final_price ?? car.base_price} />
              </div>

              {/* Promise */}
              <div id="promise" className="card mb-5 scroll-mt-24 p-7">
                <h2 className="mb-5 text-[22px]">The Covo promise</h2>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {PROMISE.map((p) => (
                    <div key={p.title} className="rounded-2xl bg-brand-tint p-[22px]">
                      <h4 className="mb-[7px] text-base text-brand-700">
                        {p.title}
                      </h4>
                      <p className="text-[13px] leading-[1.55] text-muted">
                        {p.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Other open pools for this car */}
              {pools.length > 1 && (
                <div className="card mb-5 p-7">
                  <h2 className="mb-1 text-[22px]">Open pools for this car</h2>
                  <p className="mb-4 text-sm text-muted">
                    One pool per buying month and city — join the one that fits
                    your timeline.
                  </p>
                  <div className="flex flex-col gap-2">
                    {pools.map((p) => (
                      <Link
                        key={p.id}
                        href={`/pools/${p.id}`}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-[#E6E8EC] px-4 py-3 transition hover:border-brand"
                      >
                        <div>
                          <p className="text-sm font-bold">
                            {formatMonth(p.target_month)} · {p.city_name}
                          </p>
                          <p className="tabular mt-0.5 text-xs text-muted">
                            {p.pledge_count} of {p.threshold} buyers joined
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-brand">
                          View pool →
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* FAQs */}
              <div id="faq" className="card scroll-mt-24 p-7">
                <h2 className="mb-[18px] text-[22px]">
                  FAQs about the {car.brand} {car.model} pool
                </h2>
                <Accordion items={faqs} />
              </div>
            </div>

            {/* ── Sticky pledge panel ───────────────────── */}
            <aside className="order-1 min-w-0 flex-[1_1_360px] lg:sticky lg:top-5 lg:order-2 lg:min-w-[300px]">
              <div className="card p-[26px]">
                <h1 className="mb-[3px] text-[25px]">
                  {car.brand} {car.model}{" "}
                  <span className="font-normal text-muted">{car.variant}</span>
                </h1>
                <p className="mb-[18px] text-sm text-muted">
                  {[carSpecs, "Delhi NCR"].filter(Boolean).join(" · ")}
                </p>

                <div className="mb-[3px] flex items-baseline gap-2.5">
                  <span className="tabular text-[29px] font-extrabold">
                    {inLakh(pool?.final_price ?? car.base_price)}
                  </span>
                  {saving !== null && (
                    <span className="tabular text-[15px] text-muted line-through">
                      {inLakh(car.base_price)}
                    </span>
                  )}
                </div>
                {saving !== null ? (
                  <p className="tabular mb-5 text-sm font-bold text-brand">
                    Pool saving {formatINR(saving)} ex-showroom
                  </p>
                ) : (
                  <p className="mb-5 text-[13px] leading-relaxed text-muted">
                    Ex-showroom. The pooled price is confirmed once a deal is
                    negotiated.
                  </p>
                )}

                {pool ? (
                  <div className="mb-5 rounded-2xl bg-surface p-[18px]">
                    <div className="mb-[9px] flex justify-between text-[13px] font-bold">
                      <span className="tabular">
                        {pool.pledge_count} of {pool.threshold} buyers joined
                      </span>
                      <span className="tabular text-brand">{pct}%</span>
                    </div>
                    <div className="bar mb-3">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-[13px] font-semibold text-muted">
                      {spotsLeft === 0
                        ? "Target reached — more buyers still improve the deal."
                        : `Only ${spotsLeft} ${
                            spotsLeft === 1 ? "spot" : "spots"
                          } left`}
                      {pool.deadline
                        ? ` · closes ${new Date(pool.deadline).toLocaleDateString(
                            "en-IN",
                            { day: "numeric", month: "short", year: "numeric" }
                          )}`
                        : ` · target ${formatMonth(pool.target_month)}`}
                    </p>
                  </div>
                ) : (
                  <p className="mb-5 rounded-2xl bg-brand-tint px-4 py-3.5 text-[13px] leading-relaxed text-brand-700">
                    No pool open for this car yet. Pledge and you&apos;ll start
                    the first one.
                  </p>
                )}

                <PledgeModal
                  carModelId={car.id}
                  carName={carName}
                  carSpecs={carSpecs}
                  cities={cities}
                  months={months}
                  isLoggedIn={Boolean(profile)}
                  poolNote={
                    pool
                      ? `Pool at ${pct}% · ${spotsLeft} ${
                          spotsLeft === 1 ? "spot" : "spots"
                        } left`
                      : undefined
                  }
                  savingNote={
                    saving !== null ? `Save ${formatINR(saving)}` : undefined
                  }
                />

                <p className="text-center text-xs leading-[1.5] text-muted">
                  No payment now. Withdraw anytime before the deal closes.
                </p>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-dark px-5 py-4 text-white">
                <span aria-hidden="true" className="text-xl">
                  🔒
                </span>
                <p className="text-[13px] leading-[1.5] text-on-dark-2">
                  Authorised dealers only. Your details are never shared without
                  consent.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ── Similar pools ────────────────────────────────── */}
      {similar.length > 0 && (
        <section id="similar" className="scroll-mt-24 pb-20">
          <div className="wrap">
            <h2 className="mb-6 text-[26px] md:text-[32px]">
              Similar pools you can join
            </h2>
            <div className="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map(({ car: c, pool: p }) => (
                <Link
                  key={c.id}
                  href={p ? `/pools/${p.id}` : `/cars/${c.id}`}
                  className="card overflow-hidden text-ink"
                >
                  <div className="carbox flex h-[130px] items-center justify-center text-brand">
                    {c.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={c.image_url}
                        alt={`${c.brand} ${c.model}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <CarSilhouette className="w-[150px] max-w-[75%]" />
                    )}
                  </div>
                  <div className="p-[18px]">
                    <h3 className="mb-[3px] text-base">
                      {c.brand} {c.model}
                    </h3>
                    <p className="tabular mb-2 text-xs text-muted">
                      {p
                        ? `${p.pledge_count}/${p.threshold} joined`
                        : "No pool yet"}
                    </p>
                    <p className="tabular text-base font-extrabold">
                      {inLakh(p?.final_price ?? c.base_price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
