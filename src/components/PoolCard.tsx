import Link from "next/link";
import type { Database } from "@/types/database";
import { formatINR, formatMonth } from "@/lib/format";
import { CarSilhouette } from "@/components/CarSilhouette";

type PoolSummary = Database["public"]["Views"]["pool_summary"]["Row"];

const STATUS_LABEL: Record<PoolSummary["status"], string> = {
  collecting: "Collecting pledges",
  threshold_reached: "Threshold reached",
  negotiating: "Negotiating",
  deal_secured: "Deal secured",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function PoolCard({ pool }: { pool: PoolSummary }) {
  const pct = Math.min(100, Math.round((pool.pledge_count / pool.threshold) * 100));
  const isGreenStatus = pool.status === "deal_secured" || pool.status === "threshold_reached";

  return (
    <Link
      href={`/pools/${pool.id}`}
      className="group block overflow-hidden rounded-2xl border border-ink-soft bg-surface shadow-elevate transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lift"
    >
      <div className="relative flex h-32 items-center justify-center overflow-hidden bg-gradient-to-b from-surface-hover to-surface">
        <div className="pointer-events-none absolute inset-x-0 -top-14 h-36 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.07),transparent_70%)]" />
        {pool.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pool.image_url}
            alt={`${pool.brand} ${pool.model}`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <CarSilhouette className="relative h-16 w-auto text-gray-500 transition duration-500 group-hover:scale-105 group-hover:text-gray-400" />
        )}

        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm ${
            isGreenStatus
              ? "bg-brand-light text-brand-dark ring-1 ring-brand/30"
              : "bg-black/50 text-gray-400 ring-1 ring-ink-soft"
          }`}
        >
          {STATUS_LABEL[pool.status]}
        </span>
      </div>

      <div className="border-t border-ink-softer p-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-gray-500">
          {pool.city_name} · {formatMonth(pool.target_month)}
        </p>
        <h3 className="mt-1.5 text-lg font-semibold text-ink">
          {pool.brand} {pool.model} <span className="font-normal text-gray-400">{pool.variant}</span>
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Ex-showroom from <span className="tabular">{formatINR(pool.base_price)}</span>
        </p>

        <div className="mt-5">
          <div className="flex items-center justify-between text-sm">
            <span className="tabular font-medium text-ink">
              {pool.pledge_count}
              <span className="text-gray-500">/{pool.threshold} joined</span>
            </span>
            {pool.discount_percent && (
              <span className="tabular font-medium text-brand">
                {pool.discount_percent}% off
              </span>
            )}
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
}
