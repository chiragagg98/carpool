import Link from "next/link";
import { getActivePools } from "@/lib/data";
import { PoolCard } from "@/components/PoolCard";
import { HowItWorksModal } from "@/components/HowItWorksModal";
import { FeatureCard } from "@/components/FeatureCard";
import {
  GiftCarArt,
  ShieldCarArt,
  PoolProgressArt,
} from "@/components/illustrations";

export default async function Home() {
  const pools = await getActivePools(6);

  return (
    <div>
      <HowItWorksModal />
      <section className="theme-dark relative overflow-hidden border-b border-ink-soft">
        {/* Ambient light: a green bloom behind the headline, plus a cool
            counter-glow, so the black reads as lit space rather than a void. */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(15,164,87,0.22),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_80%_110%,rgba(255,255,255,0.06),transparent_70%)]" />

        <div className="relative mx-auto max-w-5xl animate-fade-up px-4 py-28 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-light px-3.5 py-1.5 text-xs font-medium text-brand-dark">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
            </span>
            Pilot live in Delhi
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-balance text-5xl font-semibold leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
            Dealerships don&apos;t negotiate alone.
            <br className="hidden sm:block" />{" "}
            <span className="bg-gradient-to-b from-white to-white/55 bg-clip-text text-transparent">
              Buyers shouldn&apos;t either.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-gray-400">
            Pledge interest in the car you want. Once enough Delhi buyers join your pool,
            we negotiate a bulk discount with the dealership — and everyone in the pool gets it.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/cars"
              className="w-full rounded-xl bg-cta px-7 py-3.5 text-sm font-semibold text-cta-text shadow-lift transition hover:bg-cta-hover sm:w-auto"
            >
              Browse cars
            </Link>
            <Link
              href="/signup"
              className="w-full rounded-xl border border-ink-soft bg-surface px-7 py-3.5 text-sm font-semibold text-ink transition hover:border-ink-soft hover:bg-surface-hover sm:w-auto"
            >
              Create account
            </Link>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Free to pledge · No payment required · Withdraw anytime
          </p>
        </div>
      </section>

      {/* Light band: how it works + active pools. Everything else stays dark. */}
      <div className="theme-light">
      <section id="how-it-works" className="mx-auto max-w-5xl scroll-mt-24 px-4 py-24">
        <h2 className="text-3xl font-semibold text-ink sm:text-4xl">How it works</h2>
        <p className="mt-3 max-w-xl text-gray-400">
          Three steps from browsing to a better price.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Pledge your interest",
              body: "Pick a car, your city, and the month you want to buy. No payment required.",
            },
            {
              step: "2",
              title: "The pool fills up",
              body: "When enough buyers pledge for the same car in the same month, the pool hits its threshold.",
            },
            {
              step: "3",
              title: "We negotiate, you save",
              body: "We take the pool to the dealership for a bulk discount, then pass it on to everyone who joined.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="group relative overflow-hidden rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate"
            >
              <span className="pointer-events-none absolute -right-6 -top-8 select-none text-8xl font-semibold text-white/[0.03]">
                {item.step}
              </span>
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-ink-soft bg-black text-sm font-semibold text-brand">
                {item.step}
              </span>
              <h3 className="relative mt-4 font-semibold text-ink">{item.title}</h3>
              <p className="relative mt-1.5 text-sm leading-relaxed text-gray-400">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {pools.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 pb-24">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-semibold text-ink sm:text-4xl">Active pools</h2>
              <p className="mt-3 text-gray-400">Join one that&apos;s already filling up.</p>
            </div>
            <Link
              href="/cars"
              className="shrink-0 text-sm font-medium text-brand transition hover:text-brand-dark"
            >
              See all cars →
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pools.map((pool) => (
              <PoolCard key={pool.id} pool={pool} />
            ))}
          </div>
        </section>
      )}
      </div>

      <section className="theme-dark border-y border-ink-soft">
        <div className="mx-auto max-w-5xl px-4 py-24">
          <h2 className="text-3xl font-semibold text-ink sm:text-4xl">Why pledge with us</h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            <FeatureCard
              href="/cars"
              title="Pledge free, buy later"
              icon={<GiftCarArt className="relative h-16 w-auto" />}
              body="Pledging costs nothing and carries no obligation. You're only expressing interest until a deal is actually secured."
              footer={{
                label: "Ready to start?",
                action: "Browse cars",
                actionHref: "/cars",
              }}
            />

            <FeatureCard
              href="/#how-it-works"
              title="Withdraw anytime"
              icon={<ShieldCarArt className="relative h-16 w-auto" />}
              body="Change your mind before you confirm a purchase and you're out — no penalty, no questions asked."
            />

            <FeatureCard
              href="/cars"
              title="Transparent pool progress"
              icon={<PoolProgressArt className="relative h-16 w-auto" />}
              body="Every pool shows exactly how many buyers have joined, live — so you always know where things stand."
            />
          </div>
        </div>
      </section>

      <section className="theme-dark">
        <div className="mx-auto max-w-3xl px-4 py-24">
        <h2 className="text-3xl font-semibold text-ink sm:text-4xl">
          Frequently asked questions
        </h2>
        <div className="mt-10 flex flex-col gap-3">
          {[
            {
              q: "Does it cost anything to pledge?",
              a: "No. Pledging is free — you're just expressing interest. There's no payment involved until you choose to confirm a purchase after a deal is secured.",
            },
            {
              q: "What happens once my pool fills up?",
              a: "We take the pool's numbers to the dealership and negotiate a bulk discount. Once a deal is secured, everyone pledged into that pool is notified with the final price.",
            },
            {
              q: "Can I back out after pledging?",
              a: "Yes. You can withdraw from a pool at any point before you confirm a purchase, with no penalty.",
            },
            {
              q: "Why is this only available in Delhi?",
              a: "We're running a pilot in Delhi first to prove the model with local dealerships before expanding to other cities.",
            },
            {
              q: "What if my pool never reaches the threshold?",
              a: "The pool just stays open longer and keeps collecting pledges. You can withdraw anytime if your plans change in the meantime.",
            },
            {
              q: "How is the discount decided?",
              a: "It depends on the dealership and how many confirmed buyers are in the pool — a larger pool gives us more negotiating leverage.",
            },
          ].map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-ink-soft bg-surface px-5 py-4 transition duration-300 open:bg-surface-hover hover:border-ink-soft"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink marker:content-none">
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
