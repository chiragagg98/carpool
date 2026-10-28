import Link from "next/link";
import { getBrowseListings, getFeaturedPool, getPlatformStats } from "@/lib/data";
import { BrowseCarCard } from "@/components/BrowseCarCard";
import { FeaturedPoolCard } from "@/components/FeaturedPoolCard";
import { Accordion, type QA } from "@/components/Accordion";
import { formatINR } from "@/lib/format";

const FEATURES = [
  {
    href: "/cars",
    icon: "🚗",
    tint: "bg-brand-tint",
    title: "Explore, pledge, and save",
    body: "Browse live pools and pledge free on the car you want.",
  },
  {
    href: "/#pools",
    icon: "👥",
    tint: "bg-accent-tint",
    title: "Pooled dealer discounts",
    body: "Group pricing that beats walking in alone.",
    highlight: "Group pricing",
  },
  {
    href: "/#how",
    icon: "↩️",
    tint: "bg-brand-tint",
    title: "No risk, no pressure",
    body: "Free to join and you can withdraw any time before the deal closes.",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Pledge your interest",
    body: "Pick a car, your city and buying month. It's free, with no payment.",
  },
  {
    n: "2",
    title: "The pool fills up",
    body: "Buyers who want the same car join. Watch progress toward the target live.",
  },
  {
    n: "3",
    title: "We negotiate, you save",
    body: "We lock a bulk discount with dealers. You confirm only once it's secured.",
  },
];

const FAQS: QA[] = [
  {
    q: "Does it cost anything to pledge?",
    a: "No. Pledging is completely free with no payment or deposit. You only pay the dealer directly if you confirm once a discount is locked in.",
  },
  {
    q: "What happens when a pool hits its target?",
    a: "We take the pool's numbers to authorised dealerships and negotiate a bulk discount. Everyone pledged into that pool is told the final price before committing to anything.",
  },
  {
    q: "Can I withdraw after joining a pool?",
    a: "Yes, any time before the deal closes, with no penalty. Pledging signals intent — it isn't a contract to buy.",
  },
  {
    q: "Which months can I pledge for?",
    a: "From next month up to six months ahead. The current month isn't available because there isn't enough time left to negotiate a deal for it.",
  },
  {
    q: "How are the discounts decided?",
    a: "By negotiation, once a pool has real numbers behind it. We don't publish an estimated saving before a deal exists — the figure you see is the one we agreed in writing.",
  },
];

export default async function HomePage() {
  const [featured, stats, { listings }] = await Promise.all([
    getFeaturedPool(),
    getPlatformStats(),
    getBrowseListings({ limit: 3 }),
  ]);

  return (
    <>
      {/* ── HERO (dark) ─────────────────────────────────── */}
      <section className="relative overflow-hidden bg-dark text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-10 h-[520px] w-[620px]"
          style={{
            background:
              "radial-gradient(closest-side, rgba(12,170,90,.20), rgba(12,170,90,0))",
          }}
        />
        <div className="wrap relative flex flex-wrap items-center gap-12 py-16 md:py-[76px] md:pb-[88px]">
          <div className="min-w-0 flex-[999_1_480px]">
            <span className="pill mb-[22px] bg-brand/[0.14] text-brand-bright">
              🚗 Pilot live in Delhi NCR
            </span>
            <h1 className="mb-[22px] text-[40px] leading-[1.04] sm:text-[48px] lg:text-[58px]">
              Car buying,
              <br />
              pooled and
              <br />
              <span className="text-brand-bright">redefined.</span>
            </h1>
            <p className="mb-8 max-w-[500px] text-[17px] leading-[1.55] text-muted-dark md:text-[19px]">
              Pledge interest in the car you want. When enough buyers pool
              together, we negotiate a bulk discount with dealers — and everyone
              pays the better price.
            </p>
            <div className="mb-6 flex flex-wrap gap-3.5">
              <Link href="/cars" className="btn btn-green px-[30px] py-4 text-base">
                Browse active pools →
              </Link>
              <Link
                href="/signup"
                className="btn btn-outline-light px-[30px] py-4 text-base"
              >
                Create free account
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-[22px] gap-y-2 text-sm font-semibold text-muted-dark">
              <span>✓ Free to pledge</span>
              <span>✓ No payment upfront</span>
              <span>✓ Withdraw anytime</span>
            </div>
          </div>

          <div className="min-w-0 flex-[1_1_380px]">
            <FeaturedPoolCard pool={featured} />
          </div>
        </div>
      </section>

      {/* ── 3 FEATURE CARDS ─────────────────────────────── */}
      <section className="pb-10 pt-[72px]">
        <div className="wrap stagger grid gap-[22px] md:grid-cols-3">
          {FEATURES.map((f) => (
            <Link key={f.title} href={f.href} className="card group relative p-[30px]">
              <span
                aria-hidden="true"
                className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-lg text-white transition group-hover:bg-brand"
              >
                →
              </span>
              <div
                className={`mb-[60px] flex h-[54px] w-[54px] items-center justify-center rounded-[14px] text-[26px] ${f.tint}`}
              >
                {f.icon}
              </div>
              <h3 className="mb-2 max-w-[220px] text-[21px]">{f.title}</h3>
              <p className="text-[15px] leading-[1.55] text-muted">
                {f.highlight ? (
                  <>
                    <span className="font-bold text-accent">{f.highlight}</span>
                    {f.body.slice(f.highlight.length)}
                  </>
                ) : (
                  f.body
                )}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS (dark) ─────────────────────────── */}
      <section id="how" className="scroll-mt-20 bg-dark py-[88px] text-white">
        <div className="wrap">
          <div className="mb-12 max-w-[640px]">
            <span className="pill mb-4 bg-brand/[0.14] text-brand-bright">
              How it works
            </span>
            <h2 className="mb-3.5 text-[32px] md:text-[42px]">
              Three steps to a better price
            </h2>
            <p className="text-[17px] leading-[1.5] text-muted-dark md:text-lg">
              No haggling, no showroom pressure. Pool your buying power and let
              us do the negotiating.
            </p>
          </div>
          <div className="stagger grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="card-dark p-[34px]">
                <div className="mb-[22px] flex h-[50px] w-[50px] items-center justify-center rounded-[14px] bg-brand text-xl font-extrabold text-brand-ink">
                  {s.n}
                </div>
                <h3 className="mb-2.5 text-xl text-white">{s.title}</h3>
                <p className="text-[15px] leading-[1.6] text-muted-dark">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ACTIVE POOLS ────────────────────────────────── */}
      <section id="pools" className="scroll-mt-20 py-[88px]">
        <div className="wrap">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mb-2 text-[30px] md:text-[40px]">
                Active pools in Delhi
              </h2>
              <p className="text-[17px] text-muted md:text-lg">
                Join before the target date to lock the group discount.
              </p>
            </div>
            <Link href="/cars" className="btn btn-outline">
              See all cars →
            </Link>
          </div>

          {listings.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-lg font-bold">No cars in the catalogue yet</p>
              <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-muted">
                Pools appear here as soon as the Delhi catalogue is live.
              </p>
            </div>
          ) : (
            <div className="stagger grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {listings.map(({ car, pool }) => (
                <BrowseCarCard key={car.id} car={car} pool={pool} imageHeight={168} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── STATS BAND (dark) ───────────────────────────── */}
      {/* Real numbers from pool_summary. Pre-launch these read as zeros, which
          is the honest state — the mockup's figures are placeholders. */}
      <section className="bg-dark text-white">
        <div className="wrap flex flex-wrap justify-between gap-6 py-[52px]">
          <div className="flex-[1_1_200px]">
            <p className="tabular text-[32px] font-extrabold tracking-[-0.02em] text-brand-bright md:text-[38px]">
              {stats.avgSaving !== null ? formatINR(stats.avgSaving) : "—"}
            </p>
            <p className="text-sm font-semibold text-muted-dark">
              {stats.avgSaving !== null
                ? "Avg. saved per buyer"
                : "Avg. saving — after our first deal"}
            </p>
          </div>
          <div className="flex-[1_1_200px]">
            <p className="tabular text-[32px] font-extrabold tracking-[-0.02em] md:text-[38px]">
              {stats.totalPledges}
            </p>
            <p className="text-sm font-semibold text-muted-dark">Buyers pledged</p>
          </div>
          <div className="flex-[1_1_200px]">
            <p className="tabular text-[32px] font-extrabold tracking-[-0.02em] md:text-[38px]">
              {stats.activePools}
            </p>
            <p className="text-sm font-semibold text-muted-dark">Pools collecting</p>
          </div>
          <div className="flex-[1_1_200px]">
            <p className="text-[32px] font-extrabold tracking-[-0.02em] text-brand-bright md:text-[38px]">
              ₹0
            </p>
            <p className="text-sm font-semibold text-muted-dark">
              Fee to join a pool
            </p>
          </div>
        </div>
      </section>

      {/* ── NEWS ────────────────────────────────────────── */}
      {/* The design shows three article cards. We haven't published any, and
          inventing them would be the one thing this page can't afford. */}
      <section id="news" className="scroll-mt-20 bg-surface py-[88px]">
        <div className="wrap">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mb-2 text-[30px] md:text-[40px]">
                Car news &amp; buying guides
              </h2>
              <p className="text-[17px] text-muted md:text-lg">
                Stay sharp before you pledge.
              </p>
            </div>
            <Link href="/news" className="btn btn-outline">
              All articles →
            </Link>
          </div>
          <div className="card flex flex-col items-center px-6 py-14 text-center shadow-none">
            <span aria-hidden="true" className="text-3xl">
              📰
            </span>
            <p className="mt-4 text-lg font-extrabold">Nothing published yet</p>
            <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">
              We&apos;re writing these alongside the Delhi pilot. Pool
              milestones, secured deals and buying guides will land here.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ (dark) ──────────────────────────────────── */}
      <section id="faq" className="scroll-mt-20 bg-dark py-[88px] text-white">
        <div className="wrap flex flex-wrap gap-14">
          <div className="flex-[1_1_300px]">
            <h2 className="mb-3.5 text-[32px] md:text-[42px]">
              Questions,
              <br />
              answered
            </h2>
            <p className="mb-6 text-[17px] leading-[1.6] text-muted-dark">
              Everything you need to know before you pledge.
            </p>
            <Link href="/about#contact" className="btn btn-green">
              Contact support →
            </Link>
          </div>
          <div className="min-w-0 flex-[999_1_460px]">
            <Accordion items={FAQS} tone="dark" />
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <section className="bg-dark pb-[88px]">
        <div className="wrap">
          <div className="flex flex-wrap items-center justify-between gap-7 rounded-[28px] bg-gradient-to-br from-brand to-brand-700 px-8 py-12 text-white md:px-14 md:py-[60px]">
            <div className="flex-[1_1_420px]">
              <h2 className="mb-3 text-[28px] text-white md:text-[36px]">
                Ready to stop paying showroom price?
              </h2>
              <p className="text-[17px] leading-[1.5] text-[#D6F5E5] md:text-lg">
                Find your car, pledge for free, and let the pool do the work.
              </p>
            </div>
            <Link href="/cars" className="btn btn-white px-[34px] py-[17px] text-base">
              Browse cars →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
