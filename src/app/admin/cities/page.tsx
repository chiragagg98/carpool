import { getAllCities } from "@/lib/admin-data";
import { AdminPage, Panel, EmptyRow } from "@/components/admin/AdminPage";
import { AddCityForm, CityToggle } from "@/components/admin/CityControls";

export default async function AdminCitiesPage() {
  const cities = await getAllCities();
  const open = cities.filter((c) => c.is_active);

  return (
    <AdminPage
      title="Cities"
      description="Where buyers can pledge. The join_pool function checks this server-side, so a closed city can't be bypassed by calling the API directly."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`Cities (${open.length} open)`}>
          {cities.length === 0 ? (
            <EmptyRow>No cities configured.</EmptyRow>
          ) : (
            <div className="divide-y divide-ink-soft">
              {cities.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <span className="text-sm text-ink">{c.name}</span>
                  <CityToggle id={c.id} isActive={c.is_active} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Add a city">
          <AddCityForm />
          <p className="border-t border-ink-soft px-5 py-3.5 text-xs leading-relaxed text-gray-500">
            Add it closed first if you want it visible internally before buyers
            can pledge. Opening a city makes it selectable immediately on the
            pledge form.
          </p>
        </Panel>
      </div>
    </AdminPage>
  );
}
