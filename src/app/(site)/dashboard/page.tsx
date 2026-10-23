import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getMyPledges } from "@/lib/data";
import { formatINR, formatMonth } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { CarSilhouette } from "@/components/CarSilhouette";

const STATUS_STYLE: Record<string, string> = {
  pledged: "bg-ink-soft text-gray-400",
  confirmed: "bg-brand-light text-brand-dark ring-1 ring-brand/30",
  withdrawn: "bg-ink-soft text-gray-500",
};

const STATUS_LABEL: Record<string, string> = {
  pledged: "Pledged",
  confirmed: "Confirmed",
  withdrawn: "Withdrawn",
};

export default async function DashboardPage() {
  const profile = await requireUser();
  const pledges = await getMyPledges(profile.id);

  const active = pledges.filter((p) => p.status !== "withdrawn").length;

  return (
    <div>
      <PageHeader
        size="compact"
        eyebrow={
          <>
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            {active} active {active === 1 ? "pledge" : "pledges"}
          </>
        }
        title={profile.full_name ? `Welcome back, ${profile.full_name}` : "My pledges"}
        subtitle="Track how each of your pools is filling up and where your discount stands."
      />

      <div className="mx-auto max-w-4xl px-4 py-12">
        {pledges.length === 0 ? (
          <div className="flex animate-fade-up flex-col items-center rounded-3xl border border-ink-soft bg-surface px-6 py-16 text-center shadow-elevate">
            <div className="flex h-20 w-28 items-center justify-center rounded-2xl border border-ink-soft bg-black">
              <CarSilhouette className="h-10 w-auto text-gray-500" />
            </div>
            <h2 className="mt-6 text-lg font-semibold text-ink">No pledges yet</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-400">
              Pick the car you&apos;re planning to buy and we&apos;ll put you in a
              pool with other Delhi buyers going for the same model.
            </p>
            <Link
              href="/cars"
              className="mt-6 rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-text transition hover:-translate-y-0.5 hover:bg-cta-hover"
            >
              Browse cars
            </Link>
          </div>
        ) : (
          <div className="stagger flex flex-col gap-4">
            {pledges.map((pledge) => {
              const pool = pledge.pool;
              if (!pool) return null;
              const pct = Math.min(
                100,
                Math.round((pool.pledge_count / pool.threshold) * 100)
              );

              return (
                <Link
                  key={pledge.id}
                  href={`/pools/${pool.id}`}
                  className="group flex gap-5 rounded-2xl border border-ink-soft bg-surface p-5 shadow-elevate transition duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift"
                >
                  <div className="hidden h-20 w-28 shrink-0 items-center justify-center rounded-xl border border-ink-soft bg-black sm:flex">
                    <CarSilhouette className="h-9 w-auto text-gray-500 transition group-hover:text-gray-400" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-gray-500">
                          {pool.city_name} · {formatMonth(pool.target_month)}
                        </p>
                        <h3 className="mt-1 font-semibold text-ink">
                          {pool.brand} {pool.model}{" "}
                          <span className="font-normal text-gray-400">{pool.variant}</span>
                        </h3>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          STATUS_STYLE[pledge.status]
                        }`}
                      >
                        {STATUS_LABEL[pledge.status]}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="tabular font-medium text-ink">
                          {pool.pledge_count}
                          <span className="text-gray-500">/{pool.threshold} joined</span>
                        </span>
                        <span className="tabular text-gray-500">
                          From {formatINR(pool.base_price)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-soft">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark shadow-brand transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
