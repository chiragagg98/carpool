import { createCarModel } from "@/app/admin/cars/actions";
import { CarModelForm } from "@/components/CarModelForm";
import { AdminPage } from "@/components/admin/AdminPage";

export default function NewCarPage() {
  return (
    <AdminPage
      title="Add car"
      description="One row per variant. Buyers browse grouped by model, so adding several variants of the same model is expected."
    >
      <div className="max-w-2xl">
        <CarModelForm action={createCarModel} />
      </div>
    </AdminPage>
  );
}
