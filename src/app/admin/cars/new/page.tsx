import { requireAdmin } from "@/lib/auth";
import { createCarModel } from "@/app/admin/cars/actions";
import { CarModelForm } from "@/components/CarModelForm";

export default async function NewCarPage() {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold text-ink">Add car</h1>
      <div className="mt-6">
        <CarModelForm action={createCarModel} />
      </div>
    </div>
  );
}
