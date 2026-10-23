import { notFound } from "next/navigation";
import Link from "next/link";
import { getPoolWithPledges } from "@/lib/admin-data";
import { formatINR, formatMonth } from "@/lib/format";
import { AdminPoolForm } from "@/components/AdminPoolForm";
import { AdminPage, Panel, EmptyRow } from "@/components/admin/AdminPage";

export default async function AdminPoolDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const result = await getPoolWithPledges(id);
  if (!result) notFound();
  const { pool, pledges } = result;

  const active = pledges.filter((p) => p.status !== "withdrawn");
  const quotes = active
    .map((p) => p.current_quote)
    .filter((q): q is number => typeof q === "number");
  const bestQuote = quotes.length ? Math.min(...quotes) : null;
  const financing = active.filter((p) => p.needs_financing).length;
  const exchange = active.filter((p) => p.has_exchange).length;
  const pct = Math.min(100, Math.round((pool.pledge_count / pool.threshold) * 100));

  return (
    <AdminPage
      title={`${pool.brand} ${pool.model} ${pool.variant}`}
      description={`${pool.city_name} · ${formatMonth(pool.target_month)} · ex-showroom ${formatINR(pool.base_price)}`}
    >
      <Link href="/admin/pools" className="text-sm text-gray-500 transition hover:text-ink">
        ← All pools
      </Link>

      {/* What to walk into the dealership knowing. */}
      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-ink-soft bg-surface p-5">
          <p className="tabular text-2xl font-semibold text-ink">
            {pool.pledge_count}
            <span className="text-base text-gray-500">/{pool.threshold}</span>
          </p>
          <p className="mt-0.5 text-xs text-gray-500">buyers joined</p>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-ink-soft">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-ink-soft bg-surface p-5">
          <p className="tabular text-2xl font-semibold text-ink">{financing}</p>
          <p className="mt-0.5 text-xs text-gray-500">need financing</p>
        </div>
        <div className="rounded-xl border border-ink-soft bg-surface p-5">
          <p className="tabular text-2xl font-semibold text-ink">{exchange}</p>
          <p className="mt-0.5 text-xs text-gray-500">have an exchange</p>
        </div>
        <div className="rounded-xl border border-ink-soft bg-surface p-5">
          <p className="tabular text-2xl font-semibold text-brand">
            {bestQuote !== null ? formatINR(bestQuote) : "—"}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">best quote to beat</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <AdminPoolForm
          poolId={pool.id}
          status={pool.status}
          discountPercent={pool.discount_percent}
          finalPrice={pool.final_price}
          deadline={pool.deadline}
        />

        <Panel title={`Pledged buyers (${pledges.length})`}>
          {pledges.length === 0 ? (
            <EmptyRow>No pledges yet.</EmptyRow>
          ) : (
            <div className="divide-y divide-ink-soft">
              {pledges.map((pledge) => (
                <div key={pledge.id} className="px-5 py-3.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate font-medium text-ink">
                      {pledge.profile?.full_name ?? "Unnamed"}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        pledge.status === "confirmed"
                          ? "bg-brand-light text-brand-dark ring-1 ring-brand/30"
                          : "bg-ink-soft text-gray-400"
                      }`}
                    >
                      {pledge.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {pledge.profile?.email}
                    {pledge.profile?.phone && ` · +91 ${pledge.profile.phone}`}
                    {pledge.pincode && ` · PIN ${pledge.pincode}`}
                  </p>
                  {(pledge.needs_financing || pledge.has_exchange || pledge.current_quote) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {pledge.needs_financing && (
                        <span className="rounded-full border border-ink-soft bg-black px-2 py-0.5 text-[11px] text-gray-400">
                          Financing
                        </span>
                      )}
                      {pledge.has_exchange && (
                        <span className="rounded-full border border-ink-soft bg-black px-2 py-0.5 text-[11px] text-gray-400">
                          Exchange
                        </span>
                      )}
                      {pledge.current_quote && (
                        <span className="rounded-full border border-brand/30 bg-brand-light px-2 py-0.5 text-[11px] font-medium text-brand-dark">
                          {formatINR(pledge.current_quote)}
                          {pledge.current_quote_dealer && ` · ${pledge.current_quote_dealer}`}
                        </span>
                      )}
                    </div>
                  )}
                  {pledge.budget_notes && (
                    <p className="mt-2 text-xs leading-relaxed text-gray-400">
                      {pledge.budget_notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}
