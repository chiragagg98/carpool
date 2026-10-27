import Link from "next/link";
import type { Database } from "@/types/database";
import { formatINR, formatMonth } from "@/lib/format";
import { CarSilhouette } from "@/components/CarSilhouette";

type CarModel = Database["public"]["Tables"]["car_models"]["Row"];
type PoolSummary = Database["public"]["Views"]["pool_summary"]["Row"];

/** Compact lakh notation, the way Indian car prices are actually quoted. */
function inLakh(amount: number) {
  return `₹${(amount / 100000).toFixed(2)}L`;
}

export function BrowseCarCard({
  car,
  pool,
}: {
  car: CarModel;
  pool: PoolSummary | null;
}) {
  const pct =
    pool && pool.threshold > 0
      ? Math.min(100, Math.round((pool.pledge_count / pool.threshold) * 100))
      : 0;

  // Only ever shown where a negotiated price actually exists on the pool.
  const saving =
    pool && typeof pool.final_price === "number" && pool.final_price < pool.base_price
      ? pool.base_price - pool.final_price
      : null;

  const almostFull = pool !== null && pct >= 80 && pct < 100;
  const readyToNegotiate = pool !== null && pool.pledge_count >= pool.threshold;

  const href = pool ? `/pools/${pool.id}` : `/cars/${car.id}`;

  const specs = [car.fuel_type, car.transmission].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-ink-soft bg-surface shadow-elevate">
      <div className="relative flex h-32 items-center justify-center bg-gradient-to-b from-brand/15 to-brand/5">
        {saving !== null && (
          <span className="tabular absolute left-3 top-3 rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink shadow-elevate">
            Save ~{formatINR(saving)}
          </span>
        )}
        {readyToNegotiate ? (
          <span className="absolute right-3 top-3 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">
            Ready to negotiate
          </span>
        ) : almostFull ? (
          <span className="absolute right-3 top-3 rounded-full bg-amber-400/90 px-2.5 py-1 text-[11px] font-semibold text-black">
            Almost full
          </span>
        ) : null}

        {car.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={car.image_url}
            alt={`${car.brand} ${car.model}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <CarSilhouette className="h-14 w-auto text-brand" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm font-semibold text-ink">
          {car.brand} {car.model}{" "}
          <span className="font-normal text-gray-400">{car.variant}</span>
        </h3>
        <p className="mt-0.5 text-xs text-gray-500">
          {specs}
          {pool && ` · Target ${formatMonth(pool.target_month)}`}
        </p>

        <div className="mt-3">
          {pool ? (
            <>
              <div className="flex items-center justify-between text-[11px]">
                <span className="tabular text-gray-500">
                  <span className="font-semibold text-ink">{pool.pledge_count}</span> of{" "}
                  {pool.threshold} joined
                </span>
                <span className="tabular font-semibold text-brand">{pct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink-soft">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-[11px] text-gray-500">
              No pool yet — pledge to start one.
            </p>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-[11px] text-gray-500">From</p>
            <p className="tabular text-base font-semibold text-ink">
              {inLakh(pool?.final_price ?? car.base_price)}
            </p>
          </div>
          <Link
            href={href}
            className="shrink-0 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark"
          >
            {pool ? "Join" : "Pledge"}
          </Link>
        </div>
      </div>
    </div>
  );
}
