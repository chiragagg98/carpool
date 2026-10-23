import { notFound } from "next/navigation";
import Link from "next/link";
import { getCarModelAdmin } from "@/lib/admin-data";
import { updateCarModel } from "@/app/admin/cars/actions";
import { CarModelForm } from "@/components/CarModelForm";
import { ToggleActiveButton } from "@/components/ToggleActiveButton";
import { AdminPage } from "@/components/admin/AdminPage";

export default async function EditCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const car = await getCarModelAdmin(id);
  if (!car) notFound();

  return (
    <AdminPage
      title={`${car.brand} ${car.model} ${car.variant}`}
      description="Hiding a variant removes it from browse and search. Existing pools keep their pledges."
      action={<ToggleActiveButton id={car.id} isActive={car.is_active} />}
    >
      <Link
        href="/admin/cars"
        className="text-sm text-gray-500 transition hover:text-ink"
      >
        ← All cars
      </Link>
      <div className="mt-5 max-w-2xl">
        <CarModelForm action={updateCarModel} car={car} />
      </div>
    </AdminPage>
  );
}
