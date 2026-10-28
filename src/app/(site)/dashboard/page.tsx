import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getMyPledges, getBrowseListings } from "@/lib/data";
import { formatINR, formatMonth } from "@/lib/format";
import { CarSilhouette } from "@/components/CarSilhouette";

const STATUS_PILL: Record<string, string> = {
  pledged: "bg-accent-tint text-accent",
  confirmed: "bg-brand-tint text-brand-700",
  withdrawn: "bg-surface text-muted",
};

const STATUS_LABEL: Record<string, string> = {
  pledged: "Filling",
  confirmed: "Confirmed",
  withdrawn: "Withdrawn",
};

function inLakh(amount: number) {
  return `₹${(amount / 100000).toFixed(2)}L`;
}

export default async function DashboardPage() {
  const profile = await requireUser();
  const [pledges, { listings }] = await Promise.all([
    getMyPledges(profile.id),
    getBrowseListings({ limit: 6 }),
  ]);

  const activePledges = pledges.filter((p) => p.status !== "withdrawn");
  const active = activePledges.length;

  // Only counts pools that carry a real negotiated price. The mockup's
  // "₹1.67L in play" is a placeholder; an estimate here would be a number
  // we made up about the user's own money.
  const savingsInPlay = activePledges.reduce((sum, p) => {
    const pool = p.pool;
    if (!pool || typeof pool.final_price !== "number") return sum;
    if (pool.final_price >= pool.base_price) return sum;
    return sum + (pool.base_price - pool.final_price);
  }, 0);

  const nearingTarget = activePledges.filter(
    (p) => p.pool && p.pool.pledge_count / p.pool.threshold >= 0.8
  ).length;

  const myPoolIds = new Set(activePledges.map((p) => p.pool?.id).filter(Boolean));
  const suggestions = listings
    .filter((l) => l.pool && !myPoolIds.has(l.pool.id))
    .slice(0, 2);

  const firstName = profile.full_name?.split(" ")[0];

  return (
    <div className="bg-surface pb-16 pt-10">
      <div className="wrap flex flex-wrap items-start gap-8">
        {/* ── Sidebar ───────────────────────────────────── */}
        <aside className="min-w-[200px] max-w-[260px] flex-[1_1_220px]">
          {/* Only destinations that exist — the mockup's Saved cars /
              Notifications / Settings items have nothing behind them yet. */}
          <div className="card mb-4 p-3.5">
            <span className="flex items-center gap-3 rounded-xl bg-brand-tint px-4 py-3 text-[15px] font-semibold text-brand-700">
              ◉ Dashboard
            </span>
            <Link
              href="/cars"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold text-[#44505F] transition hover:bg-surface"
            >
              🚗 Browse cars
            </Link>
            {profile.role === "admin" && (
              <Link
                href="/admin"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold text-[#44505F] transition hover:bg-surface"
              >
                ⚙ Admin console
              </Link>
            )}
          </div>

          <div className="card bg-dark p-5 text-white">
            <p className="mb-1.5 text-[15px] font-extrabold">Need a hand?</p>
            <p className="mb-3.5 text-[13px] leading-[1.5] text-muted-dark">
              Covi has quick answers on how pools, pricing and timing work.
            </p>
            <Link href="/#faq" className="btn btn-green w-full">
              Read the FAQs
            </Link>
          </div>
        </aside>

        {/* ── Main ──────────────────────────────────────── */}
        <div className="min-w-0 flex-[999_1_620px]">
          <h1 className="mb-1.5 text-[28px] md:text-[34px]">
            {firstName ? `Welcome back, ${firstName} 👋` : "Your pledges"}
          </h1>
          <p className="mb-7 text-[17px] text-muted">
            {active === 0
              ? "You haven't joined a pool yet."
              : `You're in ${active} active ${active === 1 ? "pool" : "pools"}${
                  nearingTarget > 0
                    ? `. ${nearingTarget} ${
                        nearingTarget === 1 ? "is" : "are"
                      } close to the target.`
                    : "."
                }`}
          </p>

          <div className="mb-9 grid gap-5 sm:grid-cols-3">
            <div className="card p-6">
              <p className="mb-2.5 text-[13px] font-semibold text-muted">
                Active pledges
              </p>
              <p className="tabular text-[34px] font-extrabold tracking-[-0.02em]">
                {active}
              </p>
            </div>
            <div className="card p-6">
              <p className="mb-2.5 text-[13px] font-semibold text-muted">
                Savings secured
              </p>
              <p className="tabular text-[34px] font-extrabold tracking-[-0.02em] text-brand">
                {savingsInPlay > 0 ? inLakh(savingsInPlay) : "—"}
              </p>
            </div>
            <div className="card p-6">
              <p className="mb-2.5 text-[13px] font-semibold text-muted">
                Pools nearing target
              </p>
              <p className="tabular text-[34px] font-extrabold tracking-[-0.02em]">
                {nearingTarget}
              </p>
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-[22px]">My pledges</h2>
            <Link href="/cars" className="text-sm font-bold text-brand">
              + Join another pool
            </Link>
          </div>

          {pledges.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-14 text-center">
              <div className="carbox flex h-20 w-28 items-center justify-center rounded-2xl text-brand">
                <CarSilhouette className="w-16" />
              </div>
              <h3 className="mt-6 text-lg">No pledges yet</h3>
              <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted">
                Pick the car you&apos;re planning to buy and we&apos;ll put you
                in a pool with other Delhi buyers going for the same model.
              </p>
              <Link href="/cars" className="btn btn-dark mt-6">
                Browse cars
              </Link>
            </div>
          ) : (
            <div className="stagger mb-10 flex flex-col gap-4">
              {pledges.map((pledge) => {
                const pool = pledge.pool;
                if (!pool) return null;
                const pct = Math.min(
                  100,
                  Math.round((pool.pledge_count / pool.threshold) * 100)
                );
                const saving =
                  typeof pool.final_price === "number" &&
                  pool.final_price < pool.base_price
                    ? pool.base_price - pool.final_price
                    : null;

                return (
                  <div
                    key={pledge.id}
                    className="card flex flex-wrap items-center gap-5 p-5"
                  >
                    <div className="carbox flex h-20 w-[120px] shrink-0 items-center justify-center rounded-[14px] text-brand">
                      <CarSilhouette className="w-[104px]" />
                    </div>

                    <div className="min-w-0 flex-[999_1_240px]">
                      <div className="mb-1 flex flex-wrap items-center gap-2.5">
                        <h3 className="text-[18px]">
                          {pool.brand} {pool.model} {pool.variant}
                        </h3>
                        <span
                          className={`pill text-xs ${STATUS_PILL[pledge.status]}`}
                        >
                          {pledge.status === "pledged" && pct >= 80
                            ? "Almost ready"
                            : STATUS_LABEL[pledge.status]}
                        </span>
                      </div>
                      <p className="mb-3 text-[13px] text-muted">
                        {pool.city_name} · Target {formatMonth(pool.target_month)}
                        {saving !== null && ` · Save ${formatINR(saving)}`}
                      </p>
                      <div className="mb-1.5 flex justify-between text-xs font-bold">
                        <span className="tabular">
                          {pool.pledge_count} of {pool.threshold} joined
                        </span>
                        <span className="tabular text-brand">{pct}%</span>
                      </div>
                      <div className="bar">
                        <span style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <div className="shrink-0">
                      <Link href={`/pools/${pool.id}`} className="btn btn-outline">
                        View pool
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {suggestions.length > 0 && (
            <>
              <h2 className="mb-4 text-[22px]">Pools you might like</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {suggestions.map(({ car, pool }) => (
                  <div key={car.id} className="card flex items-center gap-4 p-[18px]">
                    <div className="carbox flex h-[66px] w-24 shrink-0 items-center justify-center rounded-xl text-brand">
                      <CarSilhouette className="w-[84px]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="mb-0.5 truncate text-base">
                        {car.brand} {car.model}
                      </h3>
                      <p className="tabular mb-2 text-xs text-muted">
                        {pool!.pledge_count}/{pool!.threshold} joined ·{" "}
                        {inLakh(pool!.final_price ?? car.base_price)}
                      </p>
                      <Link
                        href={`/pools/${pool!.id}`}
                        className="text-[13px] font-bold text-brand"
                      >
                        Join pool →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
