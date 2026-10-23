import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllPools } from "@/lib/admin-data";
import { formatINR, formatMonth } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";

export default async function AdminPoolsPage() {
  await requireAdmin();
  const pools = await getAllPools();

  return (
    <div>
      <PageHeader
        size="compact"
        eyebrow="Admin"
        title="Pools"
        subtitle={`${pools.length} ${pools.length === 1 ? "pool" : "pools"} across the catalogue.`}
      />

      <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="animate-fade-up overflow-x-auto rounded-2xl border border-ink-soft shadow-elevate">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs uppercase text-gray-400">
            <tr>
              <th className="px-4 py-3">Car</th>
              <th className="px-4 py-3">City / Month</th>
              <th className="px-4 py-3">Progress</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {pools.map((pool) => (
              <tr key={pool.id} className="border-t border-ink-soft">
                <td className="px-4 py-3 font-medium text-ink">
                  {pool.brand} {pool.model} {pool.variant}
                  <div className="text-xs font-normal text-gray-400">
                    {formatINR(pool.base_price)}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-400">
                  {pool.city_name} · {formatMonth(pool.target_month)}
                </td>
                <td className="px-4 py-3 text-gray-400">
                  {pool.pledge_count}/{pool.threshold}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-ink-soft px-2.5 py-1 text-xs font-medium text-gray-400">
                    {pool.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/pools/${pool.id}`}
                    className="font-medium text-ink underline"
                  >
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}
