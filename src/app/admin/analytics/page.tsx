import { getAnalyticsSummary } from "@/lib/admin-data";
import { AdminPage, StatCard, Panel, EmptyRow } from "@/components/admin/AdminPage";

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-ink-soft">
      <div
        className="h-full rounded-full bg-gradient-to-r from-brand to-brand-dark"
        style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }}
      />
    </div>
  );
}

export default async function AdminAnalyticsPage() {
  const { totalUsers, usersWithPledge, usersConfirmed, demandByModel, demandByCity } =
    await getAnalyticsSummary();

  const pledgeRate = totalUsers ? Math.round((usersWithPledge / totalUsers) * 100) : 0;
  const confirmRate = usersWithPledge
    ? Math.round((usersConfirmed / usersWithPledge) * 100)
    : 0;

  const maxModel = Math.max(1, ...demandByModel.map((r) => r.total));
  const maxCity = Math.max(1, ...demandByCity.map((r) => r.total));

  return (
    <AdminPage
      title="Analytics"
      description="Where buyers drop off, and which models are pulling demand."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Signed up" value={totalUsers} sub="total accounts" />
        <StatCard
          label="Pledged"
          value={usersWithPledge}
          sub={`${pledgeRate}% of signups`}
          tone="brand"
        />
        <StatCard
          label="Confirmed"
          value={usersConfirmed}
          sub={`${confirmRate}% of pledgers`}
          tone="brand"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Demand by car model">
          {demandByModel.length === 0 ? (
            <EmptyRow>No pledges yet.</EmptyRow>
          ) : (
            <div className="divide-y divide-ink-soft">
              {demandByModel.map((row) => (
                <div
                  key={`${row.brand}-${row.model}-${row.variant}`}
                  className="px-5 py-3"
                >
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate text-ink">
                      {row.brand} {row.model}{" "}
                      <span className="text-gray-400">{row.variant}</span>
                    </span>
                    <span className="tabular shrink-0 font-medium text-brand">
                      {row.total}
                    </span>
                  </div>
                  <Bar value={row.total} max={maxModel} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Demand by city">
          {demandByCity.length === 0 ? (
            <EmptyRow>No pledges yet.</EmptyRow>
          ) : (
            <div className="divide-y divide-ink-soft">
              {demandByCity.map((row) => (
                <div key={row.cityName} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink">{row.cityName}</span>
                    <span className="tabular font-medium text-brand">{row.total}</span>
                  </div>
                  <Bar value={row.total} max={maxCity} />
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}
