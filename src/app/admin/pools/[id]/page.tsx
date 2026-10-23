import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getPoolWithPledges } from "@/lib/admin-data";
import { formatINR, formatMonth } from "@/lib/format";
import { AdminPoolForm } from "@/components/AdminPoolForm";

export default async function AdminPoolDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const result = await getPoolWithPledges(id);
  if (!result) notFound();
  const { pool, pledges } = result;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {pool.city_name} · {formatMonth(pool.target_month)}
      </p>
      <h1 className="mt-1 text-2xl font-semibold text-ink">
        {pool.brand} {pool.model} <span className="text-gray-400">{pool.variant}</span>
      </h1>
      <p className="mt-1 text-sm text-gray-400">
        {pool.pledge_count}/{pool.threshold} joined · Ex-showroom {formatINR(pool.base_price)}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <AdminPoolForm
          poolId={pool.id}
          status={pool.status}
          discountPercent={pool.discount_percent}
          finalPrice={pool.final_price}
          deadline={pool.deadline}
        />

        <div>
          <h3 className="font-medium text-ink">Pledged buyers ({pledges.length})</h3>
          <div className="mt-3 flex flex-col gap-3">
            {pledges.map((pledge) => (
              <div key={pledge.id} className="rounded-xl border border-ink-soft p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-ink">
                    {pledge.profile?.full_name ?? "Unnamed"}
                  </span>
                  <span className="rounded-full bg-ink-soft px-2.5 py-1 text-xs text-gray-400">
                    {pledge.status}
                  </span>
                </div>
                <p className="mt-1 text-gray-400">{pledge.profile?.email}</p>
                {pledge.profile?.phone && (
                  <p className="text-gray-400">{pledge.profile.phone}</p>
                )}
                {pledge.budget_notes && (
                  <p className="mt-2 text-gray-400">Notes: {pledge.budget_notes}</p>
                )}
              </div>
            ))}
            {pledges.length === 0 && (
              <p className="text-sm text-gray-400">No pledges yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
