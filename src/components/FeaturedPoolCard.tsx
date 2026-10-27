import Link from "next/link";
import type { Database } from "@/types/database";
import { formatINR, formatMonth } from "@/lib/format";
import { CarSilhouette } from "@/components/CarSilhouette";

type PoolSummary = Database["public"]["Views"]["pool_summary"]["Row"];

/** Hero slot. Shows a real pool; nothing is invented when data is thin. */
export function FeaturedPoolCard({ pool }: { pool: PoolSummary | null }) {
  if (!pool) {
    return (
      <div className="rounded-2xl border border-ink-soft bg-surface p-6 text-center shadow-elevate">
        <div className="mx-auto flex h-28 w-full max-w-[14rem] items-center justify-center rounded-xl bg-gradient-to-b from-surface-hover to-surface">
          <CarSilhouette className="h-16 w-auto text-gray-500" />
        </div>
        <h3 className="mt-5 text-base font-semibold text-ink">
          No pool running yet
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-gray-400">
          Pick a car and you&apos;ll start the first pool in Delhi.
        </p>
        <Link
          href="/cars"
          className="mt-5 inline-block rounded-full bg-cta px-5 py-2.5 text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
        >
          Browse cars
        </Link>
      </div>
    );
  }

  const reached = pool.pledge_count >= pool.threshold;
  const pct = Math.min(
    100,
    pool.threshold > 0 ? Math.round((pool.pledge_count / pool.threshold) * 100) : 0
  );

  // Only ever shown when a negotiated price actually exists on the row.
  const saving =
    typeof pool.final_price === "number" && pool.final_price < pool.base_price
      ? pool.base_price - pool.final_price
      : null;

  return (
    <div className="rounded-2xl border border-ink-soft bg-surface p-5 shadow-elevate">
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-dark">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
          </span>
          {reached ? "Ready to negotiate" : "Pool filling now"}
        </span>
        {saving !== null && (
          <span className="tabular shrink-0 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">
            Save {formatINR(saving)}
          </span>
        )}
      </div>

      <h3 className="mt-3.5 text-lg font-semibold text-ink">
        {pool.brand} {pool.model}{" "}
        <span className="font-normal text-gray-400">{pool.variant}</span>
      </h3>
      <p className="mt-0.5 text-xs text-gray-500">
        {pool.city_name} · Target {formatMonth(pool.target_month)}
      </p>

      <div className="relative mt-4 flex h-28 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-surface-hover to-surface">
        <div className="pointer-events-none absolute inset-x-0 -top-12 h-32 bg-[radial-gradient(ellipse_at_center,rgba(15,164,87,0.18),transparent_70%)]" />
        {pool.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pool.image_url}
            alt={`${pool.brand} ${pool.model}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <CarSilhouette className="relative h-16 w-auto text-brand" />
        )}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="tabular text-gray-400">
            <span className="font-semibold text-ink">{pool.pledge_count}</span> of{" "}
            {pool.threshold} buyers joined
          </span>
          <span className="tabular font-semibold text-brand">{pct}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-soft">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark shadow-brand transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-ink-softer pt-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-gray-500">
            {pool.final_price ? "Pool price" : "Ex-showroom from"}
          </p>
          <p className="tabular text-lg font-semibold text-ink">
            {formatINR(pool.final_price ?? pool.base_price)}
          </p>
        </div>
        <Link
          href={`/pools/${pool.id}`}
          className="shrink-0 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
        >
          Join this pool
        </Link>
      </div>
    </div>
  );
}
