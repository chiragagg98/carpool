import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="About us"
        title="One buyer has no leverage. Twenty do."
        subtitle="CarPool turns scattered individual demand into a single negotiating position — and hands the discount back to the people who created it."
      />

      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="stagger flex flex-col gap-5 text-base leading-relaxed text-gray-400">
          <p>
            Buying a car in India usually means negotiating alone — and most
            dealerships simply don&apos;t move much on price for a single buyer.
            CarPool exists to change that math.
          </p>
          <p>
            We bring together buyers who want the{" "}
            <span className="text-ink">same car, in the same city, in the same month</span>, and
            combine their demand into one pool. Once a pool is big enough to
            matter to a dealership, we take it to them and negotiate a bulk
            discount — then pass that discount on to everyone who pledged in.
          </p>
          <p>
            We&apos;re currently running a pilot in Delhi while we prove out the
            model with local dealerships. If it works the way we think it will,
            we&apos;ll expand to more cities next.
          </p>
        </div>

        <div className="stagger mt-12 grid gap-4 sm:grid-cols-3">
          {[
            { stat: "Free", label: "to pledge interest" },
            { stat: "Anytime", label: "withdrawal before you confirm" },
            { stat: "Delhi", label: "where the pilot is live" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-ink-soft bg-surface p-5 shadow-elevate transition duration-300 hover:border-brand/30"
            >
              <p className="text-2xl font-semibold text-brand">{item.stat}</p>
              <p className="mt-1 text-sm text-gray-400">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-ink-soft bg-surface p-8 text-center shadow-elevate">
          <h2 className="text-xl font-semibold text-ink">Ready to pool up?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-400">
            Pledging costs nothing and you can withdraw any time before you
            confirm a purchase.
          </p>
          <Link
            href="/cars"
            className="mt-6 inline-block rounded-full bg-cta px-7 py-3 text-sm font-semibold text-cta-text transition hover:-translate-y-0.5 hover:bg-cta-hover"
          >
            Browse cars
          </Link>
        </div>
      </div>
    </div>
  );
}
