import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllPools, getAllCarModels } from "@/lib/admin-data";
import { PageHeader } from "@/components/PageHeader";

export default async function AdminHome() {
  await requireAdmin();

  const [pools, cars] = await Promise.all([getAllPools(), getAllCarModels()]);

  const counts = pools.reduce<Record<string, number>>((acc, pool) => {
    acc[pool.status] = (acc[pool.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        size="compact"
        eyebrow="Admin"
        title="Operations"
        subtitle="Manage pools, the car catalogue, and watch demand build."
      />

      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="stagger grid gap-5 sm:grid-cols-3">
          <AdminTile
            href="/admin/pools"
            title="Pools"
            value={`${pools.length} total`}
          >
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-gray-400">
              {Object.entries(counts).map(([status, count]) => (
                <span
                  key={status}
                  className="rounded-full border border-ink-soft bg-black px-2.5 py-1"
                >
                  {status.replace("_", " ")}: <span className="tabular">{count}</span>
                </span>
              ))}
            </div>
          </AdminTile>

          <AdminTile
            href="/admin/cars"
            title="Car catalogue"
            value={`${cars.length} models`}
          />

          <AdminTile
            href="/admin/analytics"
            title="Analytics"
            value="Conversion & demand"
          />
        </div>
      </div>
    </div>
  );
}

function AdminTile({
  href,
  title,
  value,
  children,
}: {
  href: string;
  title: string;
  value: string;
  children?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate transition duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-ink">{title}</h3>
        <span className="text-sm text-gray-500 transition group-hover:translate-x-0.5 group-hover:text-brand">
          →
        </span>
      </div>
      <p className="mt-1 text-sm text-gray-400">{value}</p>
      {children}
    </Link>
  );
}
