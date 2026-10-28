import Link from "next/link";
import type { Database } from "@/types/database";
import { formatMonth } from "@/lib/format";
import { CarSilhouette } from "@/components/CarSilhouette";

type CarModel = Database["public"]["Tables"]["car_models"]["Row"];
type PoolSummary = Database["public"]["Views"]["pool_summary"]["Row"];

/** Compact lakh notation, the way Indian car prices are actually quoted. */
function inLakh(amount: number) {
  return `₹${(amount / 100000).toFixed(2)}L`;
}

function savingLabel(amount: number) {
  return amount >= 100000
    ? `Save ₹${(amount / 100000).toFixed(1)}L`
    : `Save ₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function daysUntil(date: string) {
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
}

/**
 * The pool card from design/screens/{home,browse}.html — one component,
 * since the two screens draw it identically.
 */
export function BrowseCarCard({
  car,
  pool,
  imageHeight = 180,
}: {
  car: CarModel;
  pool: PoolSummary | null;
  imageHeight?: number;
}) {
  const pct =
    pool && pool.threshold > 0
      ? Math.min(100, Math.round((pool.pledge_count / pool.threshold) * 100))
      : 0;

  // Only ever shown where a negotiated price actually exists on the pool —
  // the mockup's "Save ~₹72,000" is an illustrative placeholder.
  const saving =
    pool && typeof pool.final_price === "number" && pool.final_price < pool.base_price
      ? pool.base_price - pool.final_price
      : null;

  const closingSoon =
    pool?.deadline != null && daysUntil(pool.deadline) <= 14 && daysUntil(pool.deadline) >= 0;
  const almostFull = pct >= 80 && pct < 100;
  const ready = pool !== null && pool.pledge_count >= pool.threshold;

  const href = pool ? `/pools/${pool.id}` : `/cars/${car.id}`;
  const specs = [car.fuel_type, car.transmission].filter(Boolean).join(" · ");
  const sub = [specs, pool ? `Target ${formatMonth(pool.target_month)}` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="card flex flex-col overflow-hidden">
      <div
        className="carbox flex items-center justify-center border-b border-[#EEF0F2] text-brand"
        style={{ height: imageHeight }}
      >
        {saving !== null && (
          <span className="pill absolute left-3.5 top-3.5 bg-white text-brand shadow-pill">
            {savingLabel(saving)}
          </span>
        )}
        {ready ? (
          <span className="pill absolute right-3.5 top-3.5 bg-brand-tint text-brand">
            Ready to negotiate
          </span>
        ) : almostFull ? (
          <span className="pill absolute right-3.5 top-3.5 bg-brand-tint text-brand">
            Almost full
          </span>
        ) : closingSoon ? (
          <span className="pill absolute right-3.5 top-3.5 bg-accent-tint text-accent">
            Closing soon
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
          <CarSilhouette className="w-[210px] max-w-[80%]" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-[22px]">
        <h3 className="mb-[3px] text-[19px]">
          {car.brand} {car.model} {car.variant}
        </h3>
        <p className="mb-4 text-[13px] text-muted">{sub || "Delhi NCR"}</p>

        {pool ? (
          <>
            <div className="mb-[7px] flex justify-between text-xs font-bold">
              <span className="tabular">
                {pool.pledge_count} of {pool.threshold} joined
              </span>
              <span className="tabular text-brand">{pct}%</span>
            </div>
            <div className="bar mb-[18px]">
              <span style={{ width: `${pct}%` }} />
            </div>
          </>
        ) : (
          <p className="mb-[18px] mt-auto text-[13px] text-muted">
            No pool yet — pledge to start one.
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-muted">From</p>
            <p className="tabular text-[18px] font-extrabold">
              {inLakh(pool?.final_price ?? car.base_price)}
            </p>
          </div>
          <Link href={href} className="btn btn-green px-5 py-[11px] text-sm">
            {pool ? "Join" : "Pledge"}
          </Link>
        </div>
      </div>
    </div>
  );
}
