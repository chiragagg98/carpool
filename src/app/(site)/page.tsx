import Link from "next/link";
import { getActivePools, getFeaturedPool, getPlatformStats } from "@/lib/data";
import { PoolCard } from "@/components/PoolCard";
import { HowItWorksModal } from "@/components/HowItWorksModal";
import { FeaturedPoolCard } from "@/components/FeaturedPoolCard";
import { formatINR } from "@/lib/format";
import {
  GiftCarArt,
  ShieldCarArt,
  PoolProgressArt,
} from "@/components/illustrations";

const STEPS = [
  {
    step: "1",
    title: "Pledge your interest",
    body: "Pick a car, your city and the month you plan to buy. Free, with no payment.",
  },
  {
    step: "2",
    title: "The pool fills up",
    body: "Buyers who want the same car join. Watch the progress towards the target size.",
  },
  {
    step: "3",
    title: "We negotiate, you save",
    body: "We take a bulk discount to dealerships. You confirm only once it's secured.",
  },
];

const FAQS = [
  {
    q: "Does it cost anything to pledge?",
    a: "No. Pledging is completely free with no payment or deposit. You pay the dealer directly if you confirm once a deal is secured.",
  },
  {
    q: "What happens when a pool hits its target?",
    a: "We take the pool's numbers to dealerships and negotiate a bulk discount. Everyone pledged into that pool is told the final price.",
  },
  {
    q: "Can I withdraw after joining a pool?",
    a: "Yes, any time before you confirm a purchase, with no penalty. Pledging is an expression of interest, not a commitment.",
  },
  {
    q: "Which months can I pledge for?",
    a: "From next month up to six months ahead. You can't pledge for the month already running, since there's no time left to negotiate.",
  },
  {
    q: "How are the discounts decided?",
    a: "It depends on the dealership and how many confirmed buyers are in the pool. A larger pool gives us more negotiating leverage.",
  },
];

export default async function Home() {
  const [pools, featured, stats] = await Promise.all([
    getActivePools(3),
    getFeaturedPool(),
    getPlatformStats(),
  ]);

  return (
    <div>
      <HowItWorksModal />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="theme-dark relative overflow-hidden border-b border-ink-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_30%_-10%,rgba(15,164,87,0.22),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_90%_110%,rgba(255,255,255,0.05),transparent_70%)]" />

        <div className="relative mx-auto grid max-w-6xl animate-fade-up items-center gap-12 px-4 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-light px-3.5 py-1.5 text-xs font-medium text-brand-dark">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
              </span>
              Pilot live in Delhi
            </span>

            <h1 className="mt-6 text-balance text-5xl font-semibold leading-[1.05] text-ink sm:text-6xl">
              Car buying,
              <br />
              pooled and{" "}
              <span className="text-brand">redefined.</span>
            </h1>

            <p className="mt-6 max-w-lg text-pretty text-base leading-relaxed text-gray-400">
              Pledge interest in the car you want. When enough buyers pool
              together, we negotiate a bulk discount with dealerships — and
              everyone gets the better price.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/cars"
                className="rounded-full bg-brand px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                Browse active pools →
              </Link>
              <Link
                href="/signup"
                className="rounded-full border border-ink-soft bg-surface px-6 py-3 text-center text-sm font-semibold text-ink transition hover:bg-surface-hover"
              >
                Create free account
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
              {["Free to pledge", "No payment upfront", "Withdraw anytime"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <span className="text-brand">✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <FeaturedPoolCard pool={featured} />
        </div>
      </section>

      {/* ── Value props (light) ──────────────────────────────── */}
      <section className="theme-light">
        <div className="mx-auto grid max-w-6xl gap-5 px-4 py-16 md:grid-cols-3">
          {[
            {
              icon: <GiftCarArt className="h-10 w-auto text-brand" />,
              title: "Explore, pledge, and save",
              body: "Browse every pool and pledge free on the car you want.",
              href: "/cars",
            },
            {
              icon: <PoolProgressArt className="h-10 w-auto text-brand" />,
              title: "Pooled dealer discounts",
              body: "Group pricing that beats walking in alone.",
              href: "/#how-it-works",
            },
            {
              icon: <ShieldCarArt className="h-10 w-auto text-brand" />,
              title: "No risk, no pressure",
              body: "Free to join and you can withdraw any time before the deal closes.",
              href: "/about",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="group relative rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate"
            >
              <Link
                href={card.href}
                aria-label={card.title}
                className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-cta text-cta-text transition group-hover:bg-brand group-hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <div className="flex h-14 w-20 items-center justify-center rounded-xl bg-brand-light">
                {card.icon}
              </div>
              <h3 className="mt-5 pr-10 text-lg font-semibold text-ink">{card.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-400">{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works (dark) ──────────────────────────────── */}
      <section id="how-it-works" className="theme-dark scroll-mt-24 border-y border-ink-soft">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <span className="inline-block rounded-full bg-brand-light px-3 py-1 text-[11px] font-medium text-brand-dark">
            How it works
          </span>
          <h2 className="mt-4 text-3xl font-semibold text-ink sm:text-4xl">
            Three steps to a better price
          </h2>
          <p className="mt-3 max-w-lg text-gray-400">
            No haggling, no showroom pressure. Pool up and let us do the negotiating.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="relative overflow-hidden rounded-2xl border border-ink-soft bg-surface p-6"
              >
                <span className="pointer-events-none absolute -right-5 -top-7 select-none text-7xl font-semibold text-white/[0.03]">
                  {item.step}
                </span>
                <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-semibold text-white">
                  {item.step}
                </span>
                <h3 className="relative mt-4 font-semibold text-ink">{item.title}</h3>
                <p className="relative mt-1.5 text-sm leading-relaxed text-gray-400">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Active pools (light) ─────────────────────────────── */}
      <section className="theme-light">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-semibold text-ink sm:text-4xl">
                Active pools in Delhi
              </h2>
              <p className="mt-3 text-gray-400">
                Join before the target date to lock the group discount.
              </p>
            </div>
            <Link
              href="/cars"
              className="shrink-0 text-sm font-medium text-brand transition hover:text-brand-dark"
            >
              See all cars →
            </Link>
          </div>

          {pools.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-ink-soft bg-surface p-12 text-center shadow-elevate">
              <h3 className="text-lg font-semibold text-ink">No pools running yet</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-400">
                Pools open the moment someone pledges. Pick a car and you&apos;ll
                start the first one.
              </p>
              <Link
                href="/cars"
                className="mt-6 inline-block rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
              >
                Browse cars
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pools.map((pool) => (
                <PoolCard key={pool.id} pool={pool} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Stats (dark). Real counts, zeros included. ───────── */}
      <section className="theme-dark border-y border-ink-soft">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              value: stats.avgSaving !== null ? formatINR(stats.avgSaving) : "—",
              label:
                stats.avgSaving !== null
                  ? "Avg. saved per buyer"
                  : "Avg. saving, once deals close",
            },
            { value: stats.totalPledges, label: "Pledges made" },
            { value: stats.activePools, label: "Pools open now" },
            { value: "₹0", label: "Free to join a pool" },
          ].map((s) => (
            <div key={s.label}>
              <p className="tabular text-3xl font-semibold text-ink">{s.value}</p>
              <p className="mt-1 text-sm text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ (dark) ───────────────────────────────────────── */}
      <section className="theme-dark">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-semibold text-ink sm:text-4xl">
              Questions,
              <br />
              answered
            </h2>
            <p className="mt-3 text-gray-400">
              Everything you need to know before you pledge.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              How it works →
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {FAQS.map((item) => (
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

      {/* ── Closing CTA ──────────────────────────────────────── */}
      <section className="theme-dark px-4 pb-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-br from-brand to-brand-dark px-8 py-10 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">
              Ready to stop paying showroom price?
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Find your car, pledge for free, and let the pool do the work.
            </p>
          </div>
          <Link
            href="/cars"
            className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0b753e] transition hover:bg-white/90"
          >
            Browse cars →
          </Link>
        </div>
      </section>
    </div>
  );
}
