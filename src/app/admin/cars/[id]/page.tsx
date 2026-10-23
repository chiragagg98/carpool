import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getCarModelAdmin } from "@/lib/admin-data";
import { updateCarModel } from "@/app/admin/cars/actions";
import { CarModelForm } from "@/components/CarModelForm";
import { ToggleActiveButton } from "@/components/ToggleActiveButton";

export default async function EditCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const car = await getCarModelAdmin(id);
  if (!car) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ink">
          {car.brand} {car.model} {car.variant}
        </h1>
        <ToggleActiveButton id={car.id} isActive={car.is_active} />
      </div>
      <div className="mt-6">
        <CarModelForm action={updateCarModel} car={car} />
      </div>
    </div>
  );
}
