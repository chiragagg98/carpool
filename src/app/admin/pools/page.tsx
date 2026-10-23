import Link from "next/link";
import { getAllPools } from "@/lib/admin-data";
import { formatINR, formatMonth } from "@/lib/format";
import { AdminPage, Panel, EmptyRow } from "@/components/admin/AdminPage";

const STATUS_STYLE: Record<string, string> = {
  collecting: "bg-ink-soft text-gray-400",
  threshold_reached: "bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30",
  negotiating: "bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30",
  deal_secured: "bg-brand-light text-brand-dark ring-1 ring-brand/30",
  completed: "bg-brand-light text-brand-dark ring-1 ring-brand/30",
  cancelled: "bg-ink-soft text-gray-500",
};

export default async function AdminPoolsPage() {
  const pools = await getAllPools();

  return (
    <AdminPage
      title="Pools"
      description="Every pool across the catalogue. Open one to set its status, discount and final price."
    >
      <Panel title={`All pools (${pools.length})`}>
        {pools.length === 0 ? (
          <EmptyRow>
            No pools yet — one is created automatically the first time someone
            pledges for a car, city and month.
          </EmptyRow>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink-soft text-[11px] uppercase tracking-[0.08em] text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Car</th>
                  <th className="px-5 py-3 font-medium">City / Month</th>
                  <th className="px-5 py-3 font-medium">Progress</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-soft">
                {pools.map((pool) => {
                  const pct = Math.min(
                    100,
                    Math.round((pool.pledge_count / pool.threshold) * 100)
                  );
                  return (
                    <tr key={pool.id} className="transition hover:bg-surface-hover">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">
                          {pool.brand} {pool.model}{" "}
                          <span className="font-normal text-gray-400">{pool.variant}</span>
                        </p>
                        <p className="tabular text-xs text-gray-500">
                          {formatINR(pool.base_price)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-gray-400">
                        {pool.city_name}
                        <span className="block text-xs text-gray-500">
                          {formatMonth(pool.target_month)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="tabular text-ink">
                          {pool.pledge_count}
                          <span className="text-gray-500">/{pool.threshold}</span>
                        </span>
                        <div className="mt-1.5 h-1 w-24 overflow-hidden rounded-full bg-ink-soft">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            STATUS_STYLE[pool.status]
                          }`}
                        >
                          {pool.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/pools/${pool.id}`}
                          className="text-xs font-medium text-brand hover:underline"
                        >
                          Manage →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </AdminPage>
  );
}
