import { requireAdmin } from "@/lib/auth";
import { getAnalyticsSummary } from "@/lib/admin-data";
import { PageHeader } from "@/components/PageHeader";

export default async function AdminAnalyticsPage() {
  await requireAdmin();
  const { totalUsers, usersWithPledge, usersConfirmed, demandByModel, demandByCity } =
    await getAnalyticsSummary();

  return (
    <div>
      <PageHeader
        size="compact"
        eyebrow="Admin"
        title="Analytics"
        subtitle="Where buyers drop off, and which models are pulling demand."
      />

      <div className="mx-auto max-w-5xl px-4 py-12">
      <div>
        <h2 className="text-sm font-medium text-gray-400">Conversion funnel</h2>
        <div className="stagger mt-4 grid gap-4 sm:grid-cols-3">
          <FunnelStat label="Signed up" value={totalUsers} />
          <FunnelStat label="Pledged into a pool" value={usersWithPledge} />
          <FunnelStat label="Confirmed a purchase" value={usersConfirmed} />
        </div>
      </div>

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="text-sm font-medium text-gray-400">Demand by car model</h2>
          <div className="mt-3 flex flex-col gap-2">
            {demandByModel.length === 0 && (
              <p className="text-sm text-gray-400">No pledges yet.</p>
            )}
            {demandByModel.map((row) => (
              <div
                key={`${row.brand}-${row.model}-${row.variant}`}
                className="flex items-center justify-between rounded-xl border border-ink-soft bg-surface px-4 py-2.5 text-sm transition hover:border-brand/30"
              >
                <span className="text-ink">
                  {row.brand} {row.model} <span className="text-gray-400">{row.variant}</span>
                </span>
                <span className="font-medium text-brand">{row.total}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-gray-400">Demand by city</h2>
          <div className="mt-3 flex flex-col gap-2">
            {demandByCity.length === 0 && (
              <p className="text-sm text-gray-400">No pledges yet.</p>
            )}
            {demandByCity.map((row) => (
              <div
                key={row.cityName}
                className="flex items-center justify-between rounded-xl border border-ink-soft bg-surface px-4 py-2.5 text-sm transition hover:border-brand/30"
              >
                <span className="text-ink">{row.cityName}</span>
                <span className="font-medium text-brand">{row.total}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

function FunnelStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
      <p className="tabular text-3xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-sm text-gray-400">{label}</p>
    </div>
  );
}
