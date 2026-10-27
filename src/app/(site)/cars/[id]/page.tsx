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
import { JoinPoolForm } from "@/components/JoinPoolForm";
import { BrowseCarCard } from "@/components/BrowseCarCard";
import { CarSilhouette } from "@/components/CarSilhouette";
import { EmiCalculator } from "@/components/EmiCalculator";

const SECTIONS = [
  { id: "specifications", label: "Specifications" },
  { id: "how-pool-works", label: "How the pool works" },
  { id: "emi", label: "EMI calculator" },
  { id: "promise", label: "The CarPool promise" },
  { id: "faqs", label: "FAQs" },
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

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-ink-soft bg-surface p-4">
      <p className="text-[11px] text-gray-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-ink">{value}</p>
    </div>
  );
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

  // A struck-through price and a saving figure are only shown where a pool
  // actually has a negotiated price recorded — never as an estimate.
  const saving =
    pool && typeof pool.final_price === "number" && pool.final_price < pool.base_price
      ? pool.base_price - pool.final_price
      : null;

  // Only the specs this car actually carries; no invented engine or mileage.
  const specs = [
    car.fuel_type && { label: "Fuel type", value: car.fuel_type },
    car.transmission && { label: "Transmission", value: car.transmission },
    car.body_type && { label: "Body type", value: car.body_type },
    car.seating && { label: "Seating", value: `${car.seating} seater` },
    { label: "Ex-showroom", value: formatINR(car.base_price) },
    { label: "Pool target", value: `${car.default_threshold} buyers` },
  ].filter(Boolean) as { label: string; value: string }[];

  const faqs = [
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
      q: "Do I pay CarPool anything?",
      a: "No. Pledging is free and you pay the dealership directly for the car itself.",
    },
  ];

  return (
    <div className="theme-light">
      {/* Section nav */}
      <div className="theme-dark sticky top-[136px] z-30 md:top-[71px] border-b border-ink-soft">
        <nav className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 py-3 text-xs">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="whitespace-nowrap text-gray-400 transition hover:text-ink"
            >
              {s.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <nav className="text-xs text-gray-500">
          <Link href="/" className="transition hover:text-ink">
            Home
          </Link>
          <span className="px-1.5">/</span>
          <Link href="/cars" className="transition hover:text-ink">
            Browse
          </Link>
          <span className="px-1.5">/</span>
          <span className="text-ink">
            {car.brand} {car.model} {car.variant}
          </span>
        </nav>

        {/* Explicit grid placement so the phone order is image → price →
            details, while the desktop keeps the two-column layout with the
            pledge panel spanning both rows (which is what lets it stick). */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.45fr_1fr] lg:gap-8">
          {/* ── Hero image ───────────────────────────────── */}
          <div className="relative flex h-60 items-center justify-center overflow-hidden rounded-2xl border border-ink-soft bg-gradient-to-b from-brand/15 to-brand/5 sm:h-72 lg:col-start-1 lg:row-start-1">
            {pool && (
              <span className="absolute left-4 top-4 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-brand shadow-elevate">
                {pool.pledge_count >= pool.threshold
                  ? "Ready to negotiate"
                  : "Pool filling now"}
              </span>
            )}
            {car.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={car.image_url}
                alt={`${car.brand} ${car.model}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <CarSilhouette className="h-28 w-auto text-brand" />
            )}
          </div>

          {/* ── Details column ───────────────────────────── */}
          <div className="order-3 flex flex-col gap-6 lg:col-start-1 lg:row-start-2">
            <section id="specifications" className="scroll-mt-[180px] md:scroll-mt-32">
              <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
                <h2 className="text-lg font-semibold text-ink">Key specifications</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {specs.map((s) => (
                    <Spec key={s.label} label={s.label} value={s.value} />
                  ))}
                </div>
              </div>
            </section>

            <section id="how-pool-works" className="scroll-mt-[180px] md:scroll-mt-32">
              <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
                <h2 className="text-lg font-semibold text-ink">How this pool works</h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-400">
                  This pool needs {car.default_threshold} committed buyers in Delhi
                  for the same buying month. Once it fills, we negotiate a bulk
                  discount with authorised {car.brand} dealers and share the final
                  on-road price with everyone.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {[
                    { n: "1", t: "Pledge free", b: "No payment, no deposit — just your intent." },
                    { n: "2", t: `Pool fills to ${car.default_threshold}`, b: "We unlock the group discount at the target." },
                    { n: "3", t: "Confirm & save", b: "Pay the dealer directly at the agreed price." },
                  ].map((s) => (
                    <div key={s.n} className="rounded-xl border border-ink-soft p-4">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-xs font-semibold text-white">
                        {s.n}
                      </span>
                      <p className="mt-3 text-sm font-semibold text-ink">{s.t}</p>
                      <p className="mt-1 text-xs leading-relaxed text-gray-400">{s.b}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section id="emi" className="scroll-mt-[180px] md:scroll-mt-32">
              <EmiCalculator price={pool?.final_price ?? car.base_price} />
            </section>

            <section id="promise" className="scroll-mt-[180px] md:scroll-mt-32">
              <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
                <h2 className="text-lg font-semibold text-ink">The CarPool promise</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {PROMISE.map((p) => (
                    <div key={p.title} className="rounded-xl bg-brand-light p-4">
                      <p className="text-sm font-semibold text-brand-dark">{p.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-gray-400">
                        {p.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {pools.length > 1 && (
              <section id="open-pools" className="scroll-mt-[180px] md:scroll-mt-32">
                <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
                  <h2 className="text-lg font-semibold text-ink">
                    Open pools for this car
                  </h2>
                  <p className="mt-1 text-sm text-gray-400">
                    One pool per buying month and city — join the one that fits
                    your timeline.
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    {pools.map((p) => (
                      <Link
                        key={p.id}
                        href={`/pools/${p.id}`}
                        className="flex items-center justify-between gap-4 rounded-xl border border-ink-soft px-4 py-3 transition hover:border-brand/40"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {formatMonth(p.target_month)} · {p.city_name}
                          </p>
                          <p className="tabular mt-0.5 text-xs text-gray-500">
                            {p.pledge_count} of {p.threshold} buyers joined
                          </p>
                        </div>
                        <span className="text-xs font-medium text-brand">
                          View pool →
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* The full pledge form lives here; the sticky panel links to it. */}
            <section id="pledge" className="scroll-mt-[180px] md:scroll-mt-32">
              <JoinPoolForm
                carModelId={car.id}
                cities={cities}
                months={months}
                isLoggedIn={Boolean(profile)}
                heading={`Pledge for the ${car.model} ${car.variant}`}
              />
            </section>

            <section id="faqs" className="scroll-mt-[180px] md:scroll-mt-32">
              <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
                <h2 className="text-lg font-semibold text-ink">
                  FAQs about the {car.brand} {car.model} pool
                </h2>
                <div className="mt-4 flex flex-col gap-2.5">
                  {faqs.map((item) => (
                    <details
                      key={item.q}
                      className="group rounded-xl border border-ink-soft px-4 py-3 open:bg-surface-hover"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink marker:content-none">
                        {item.q}
                        <span className="shrink-0 text-gray-500 transition duration-300 group-open:rotate-45 group-open:text-brand">
                          +
                        </span>
                      </summary>
                      <p className="mt-2.5 text-xs leading-relaxed text-gray-400">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* ── Sticky pledge panel ──────────────────────── */}
          <aside className="order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-[128px]">
            <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
              <h1 className="text-xl font-semibold text-ink">
                {car.brand} {car.model}{" "}
                <span className="font-normal text-gray-400">{car.variant}</span>
              </h1>
              <p className="mt-1 text-xs text-gray-500">
                {[car.fuel_type, car.transmission, "Delhi"].filter(Boolean).join(" · ")}
              </p>

              <div className="mt-4 flex items-baseline gap-2.5">
                <p className="tabular text-2xl font-semibold text-ink">
                  {formatINR(pool?.final_price ?? car.base_price)}
                </p>
                {saving !== null && (
                  <p className="tabular text-sm text-gray-500 line-through">
                    {formatINR(car.base_price)}
                  </p>
                )}
              </div>
              {saving !== null ? (
                <p className="tabular mt-1 text-xs font-medium text-brand">
                  Pool saving {formatINR(saving)} ex-showroom
                </p>
              ) : (
                <p className="mt-1 text-xs text-gray-500">
                  Ex-showroom. The pooled price is confirmed once a deal is
                  negotiated.
                </p>
              )}

              {pool ? (
                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="tabular text-gray-500">
                      <span className="font-semibold text-ink">
                        {pool.pledge_count}
                      </span>{" "}
                      of {pool.threshold} buyers joined
                    </span>
                    <span className="tabular font-semibold text-brand">{pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-soft">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-gray-500">
                    {spotsLeft === 0
                      ? "Target reached — more buyers still improve the deal."
                      : `${spotsLeft} ${spotsLeft === 1 ? "spot" : "spots"} to target`}
                    {pool.deadline &&
                      ` · closes ${new Date(pool.deadline).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}`}
                    {!pool.deadline && ` · target ${formatMonth(pool.target_month)}`}
                  </p>
                </div>
              ) : (
                <p className="mt-5 rounded-xl bg-brand-light px-4 py-3 text-xs leading-relaxed text-brand-dark">
                  No pool open for this car yet. Pledge and you&apos;ll start the
                  first one.
                </p>
              )}

              <a
                href="#pledge"
                className="mt-5 block rounded-full bg-brand px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                Pledge interest — it&apos;s free
              </a>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-gray-500">
                No payment now. Withdraw anytime before the deal closes.
              </p>
            </div>

            <div className="theme-dark mt-4 flex items-start gap-3 rounded-2xl p-4">
              <span aria-hidden="true" className="text-base">
                🔒
              </span>
              <p className="text-[11px] leading-relaxed text-gray-400">
                Authorised dealers only. Your details are never shared without
                your consent.
              </p>
            </div>
          </aside>
        </div>

        {/* ── Similar pools ──────────────────────────────── */}
        {similar.length > 0 && (
          <section id="similar" className="mt-14 scroll-mt-[180px] md:scroll-mt-32">
            <h2 className="text-2xl font-semibold text-ink">
              Similar cars you can pool on
            </h2>
            <div className="stagger mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map(({ car: c, pool: p }) => (
                <BrowseCarCard key={c.id} car={c} pool={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
