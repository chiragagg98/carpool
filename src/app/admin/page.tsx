import Link from "next/link";
import { getAdminOverview } from "@/lib/admin-data";
import { formatINR, formatMonth } from "@/lib/format";
import { AdminPage, StatCard, Panel, EmptyRow } from "@/components/admin/AdminPage";

export default async function AdminDashboard() {
  const o = await getAdminOverview();

  return (
    <AdminPage
      title="Dashboard"
      description="Where demand stands, and which pools need you to act."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Buyers" value={o.totalUsers} sub="registered accounts" />
        <StatCard
          label="Active pledges"
          value={o.activePledges}
          sub={`${o.confirmedPledges} confirmed`}
          tone="brand"
        />
        <StatCard label="Pools" value={o.totalPools} sub={`${o.activeCars} cars listed`} />
        <StatCard
          label="Ready to negotiate"
          value={o.needsAction.length}
          sub="threshold reached"
          tone={o.needsAction.length > 0 ? "warn" : "default"}
        />
      </div>

      {/* The queue: pools that hit their number and are waiting on us. */}
      <div className="mt-6">
        <Panel
          title="Needs action — threshold reached"
          action={
            <Link href="/admin/pools" className="text-xs font-medium text-brand hover:underline">
              All pools →
            </Link>
          }
        >
          {o.needsAction.length === 0 ? (
            <EmptyRow>
              No pool has hit its threshold yet. They&apos;ll queue up here when they do.
            </EmptyRow>
          ) : (
            <div className="divide-y divide-ink-soft">
              {o.needsAction.map((p) => (
                <Link
                  key={p.id}
                  href={`/admin/pools/${p.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-surface-hover"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {p.brand} {p.model}{" "}
                      <span className="font-normal text-gray-400">{p.variant}</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      {p.city_name} · {formatMonth(p.target_month)}
                    </p>
                  </div>
                  <span className="tabular shrink-0 rounded-full bg-brand-light px-2.5 py-1 text-xs font-medium text-brand-dark">
                    {p.pledge_count}/{p.threshold}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Filling up — 60%+ of threshold">
          {o.closeToThreshold.length === 0 ? (
            <EmptyRow>Nothing close to threshold yet.</EmptyRow>
          ) : (
            <div className="divide-y divide-ink-soft">
              {o.closeToThreshold.map((p) => (
                <div key={p.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm text-ink">
                      {p.brand} {p.model} <span className="text-gray-400">{p.variant}</span>
                    </p>
                    <span className="tabular shrink-0 text-xs text-gray-400">
                      {p.pledge_count}/{p.threshold}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-soft">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark"
                      style={{
                        width: `${Math.min(100, (p.pledge_count / p.threshold) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        {/* Signals collected at pledge time that shape the dealer conversation. */}
        <Panel
          title="Negotiating context"
          action={
            <Link href="/admin/pledges" className="text-xs font-medium text-brand hover:underline">
              All pledges →
            </Link>
          }
        >
          <div className="grid grid-cols-2 divide-x divide-ink-soft">
            <div className="px-5 py-4">
              <p className="tabular text-2xl font-semibold text-ink">{o.financingShare}%</p>
              <p className="mt-0.5 text-xs text-gray-500">need financing</p>
            </div>
            <div className="px-5 py-4">
              <p className="tabular text-2xl font-semibold text-ink">{o.exchangeShare}%</p>
              <p className="mt-0.5 text-xs text-gray-500">have an exchange</p>
            </div>
          </div>
          <div className="border-t border-ink-soft px-5 py-4">
            <p className="text-xs text-gray-500">Dealer quotes shared</p>
            <p className="mt-1 text-sm text-ink">
              <span className="tabular font-semibold">{o.quotesShared}</span> buyers
              {o.avgQuote !== null && (
                <>
                  {" · avg "}
                  <span className="tabular font-semibold text-brand">
                    {formatINR(o.avgQuote)}
                  </span>
                </>
              )}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
              Beat the average and every buyer in the pool is better off than
              their own quote.
            </p>
          </div>
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="Top pools by demand">
          {o.topPools.length === 0 ? (
            <EmptyRow>No pledges yet.</EmptyRow>
          ) : (
            <div className="divide-y divide-ink-soft">
              {o.topPools.map((p) => (
                <Link
                  key={p.id}
                  href={`/admin/pools/${p.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-3 transition hover:bg-surface-hover"
                >
                  <p className="truncate text-sm text-ink">
                    {p.brand} {p.model} <span className="text-gray-400">{p.variant}</span>
                  </p>
                  <div className="flex shrink-0 items-center gap-3 text-xs">
                    <span className="text-gray-500">{p.status.replace("_", " ")}</span>
                    <span className="tabular font-medium text-brand">
                      {p.pledge_count}/{p.threshold}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}
