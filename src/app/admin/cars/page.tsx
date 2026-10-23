import Link from "next/link";
import { getAllCarModels } from "@/lib/admin-data";
import { formatINR } from "@/lib/format";
import { AdminPage, Panel, EmptyRow } from "@/components/admin/AdminPage";

export default async function AdminCarsPage() {
  const cars = await getAllCarModels();
  const active = cars.filter((c) => c.is_active).length;

  // Buyers browse by model, so mirror that grouping here.
  const models = new Set(cars.map((c) => `${c.brand} ${c.model}`)).size;

  return (
    <AdminPage
      title="Car catalogue"
      description={`${cars.length} variants across ${models} models · ${active} live. Verify pricing before sharing — buyers negotiate against these figures.`}
      action={
        <Link
          href="/admin/cars/new"
          className="shrink-0 rounded-lg bg-cta px-4 py-2 text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
        >
          Add car
        </Link>
      }
    >
      <Panel title={`All variants (${cars.length})`}>
        {cars.length === 0 ? (
          <EmptyRow>No cars in the catalogue yet.</EmptyRow>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink-soft text-[11px] uppercase tracking-[0.08em] text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Model</th>
                  <th className="px-5 py-3 font-medium">Variant</th>
                  <th className="px-5 py-3 font-medium">Price</th>
                  <th className="px-5 py-3 font-medium">Threshold</th>
                  <th className="px-5 py-3 font-medium">Live</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-soft">
                {cars.map((car) => (
                  <tr key={car.id} className="transition hover:bg-surface-hover">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">
                        {car.brand} {car.model}
                      </p>
                      <p className="text-xs text-gray-500">
                        {[car.fuel_type, car.body_type].filter(Boolean).join(" · ")}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400">{car.variant}</td>
                    <td className="tabular px-5 py-3.5 text-ink">
                      {formatINR(car.base_price)}
                    </td>
                    <td className="tabular px-5 py-3.5 text-gray-400">
                      {car.default_threshold}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          car.is_active
                            ? "bg-brand-light text-brand-dark ring-1 ring-brand/30"
                            : "bg-ink-soft text-gray-500"
                        }`}
                      >
                        {car.is_active ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/cars/${car.id}`}
                        className="text-xs font-medium text-brand hover:underline"
                      >
                        Edit →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </AdminPage>
  );
}
