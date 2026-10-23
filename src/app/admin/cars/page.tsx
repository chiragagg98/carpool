import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllCarModels } from "@/lib/admin-data";
import { formatINR } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";

export default async function AdminCarsPage() {
  await requireAdmin();
  const cars = await getAllCarModels();

  return (
    <div>
      <PageHeader
        size="compact"
        eyebrow="Admin"
        title="Car catalogue"
        subtitle={`${cars.length} ${cars.length === 1 ? "model" : "models"}. Verify pricing before going live.`}
      >
        <Link
          href="/admin/cars/new"
          className="mt-6 inline-block rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-text transition hover:-translate-y-0.5 hover:bg-cta-hover"
        >
          Add car
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="animate-fade-up overflow-x-auto rounded-2xl border border-ink-soft shadow-elevate">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs uppercase text-gray-400">
            <tr>
              <th className="px-4 py-3">Car</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Threshold</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {cars.map((car) => (
              <tr key={car.id} className="border-t border-ink-soft">
                <td className="px-4 py-3 font-medium text-ink">
                  {car.brand} {car.model} {car.variant}
                </td>
                <td className="px-4 py-3 text-gray-400">{formatINR(car.base_price)}</td>
                <td className="px-4 py-3 text-gray-400">{car.default_threshold}</td>
                <td className="px-4 py-3 text-gray-400">{car.is_active ? "Yes" : "No"}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/cars/${car.id}`} className="font-medium text-ink underline">
                    Edit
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
