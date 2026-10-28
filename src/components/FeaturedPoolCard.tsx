import Link from "next/link";
import type { Database } from "@/types/database";
import { formatMonth } from "@/lib/format";
import { CarSilhouette } from "@/components/CarSilhouette";

type PoolSummary = Database["public"]["Views"]["pool_summary"]["Row"];

function inLakh(amount: number) {
  return `₹${(amount / 100000).toFixed(2)}L`;
}

/** The dark hero card from design/screens/home.html. */
export function FeaturedPoolCard({ pool }: { pool: PoolSummary | null }) {
  if (!pool) {
    // No pool has traction yet. A flagship card reading "0 of 10 joined"
    // argues against the product, so the hero invites the first pledge.
    return (
      <div className="card-dark p-6">
        <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.08em] text-brand-bright">
          No pool filling yet
        </p>
        <h3 className="text-[21px] text-white">Be the first to pledge</h3>
        <p className="mt-0.5 text-sm text-muted-dark">Delhi NCR</p>

        <div className="carbox-dark mb-[18px] mt-4 flex h-[168px] items-center justify-center rounded-2xl text-brand-bright">
          <CarSilhouette
            className="w-[230px] max-w-[85%]"
            wheel="#06210F"
            hub="#2EDB82"
          />
        </div>

        <p className="mb-[18px] text-sm leading-relaxed text-muted-dark">
          Pledging opens a pool for your car, city and buying month. Other
          buyers join it from there.
        </p>
        <Link href="/cars" className="btn btn-green w-full">
          Find your car
        </Link>
      </div>
    );
  }

  const pct = Math.min(
    100,
    pool.threshold > 0 ? Math.round((pool.pledge_count / pool.threshold) * 100) : 0
  );

  // Shown only where a negotiated price exists — never as an estimate.
  const saving =
    typeof pool.final_price === "number" && pool.final_price < pool.base_price
      ? pool.base_price - pool.final_price
      : null;

  return (
    <div className="card-dark p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.08em] text-brand-bright">
            {pool.pledge_count >= pool.threshold
              ? "Ready to negotiate"
              : "Pool filling now"}
          </p>
          <h3 className="truncate text-[21px] text-white">
            {pool.brand} {pool.model} {pool.variant}
          </h3>
          <p className="mt-0.5 text-sm text-muted-dark">
            {pool.city_name} · Target {formatMonth(pool.target_month)}
          </p>
        </div>
        {saving !== null && (
          <span className="pill shrink-0 whitespace-nowrap bg-brand/[0.16] text-brand-bright">
            Save ₹{Math.round(saving).toLocaleString("en-IN")}
          </span>
        )}
      </div>

      <div className="carbox-dark mb-[18px] flex h-[168px] items-center justify-center overflow-hidden rounded-2xl text-brand-bright">
        {pool.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pool.image_url}
            alt={`${pool.brand} ${pool.model}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <CarSilhouette
            className="w-[230px] max-w-[85%]"
            wheel="#06210F"
            hub="#2EDB82"
          />
        )}
      </div>

      <div className="mb-2 flex justify-between text-[13px] font-bold text-white">
        <span className="tabular">
          {pool.pledge_count} of {pool.threshold} buyers joined
        </span>
        <span className="tabular text-brand-bright">{pct}%</span>
      </div>
      <div className="bar bar-dark mb-[18px]">
        <span style={{ width: `${pct}%` }} />
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="mb-0.5 text-xs text-muted-dark">From (ex-showroom)</p>
          <p className="tabular text-xl font-extrabold text-white">
            {inLakh(pool.final_price ?? pool.base_price)}
          </p>
        </div>
        <Link href={`/pools/${pool.id}`} className="btn btn-green">
          Join this pool
        </Link>
      </div>
    </div>
  );
}
