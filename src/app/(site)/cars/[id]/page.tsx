import { notFound } from "next/navigation";
import Link from "next/link";
import { getCarModel, getActiveCities, getPoolsForCarModel } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { getUpcomingMonths } from "@/lib/months";
import { formatINR } from "@/lib/format";
import { JoinPoolForm } from "@/components/JoinPoolForm";
import { PoolCard } from "@/components/PoolCard";
import { CarSilhouette } from "@/components/CarSilhouette";

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [car, cities, pools, profile] = await Promise.all([
    getCarModel(id),
    getActiveCities(),
    getPoolsForCarModel(id),
    getCurrentProfile(),
  ]);

  if (!car) notFound();

  const months = getUpcomingMonths();

  return (
    <div>
      <section className="theme-dark relative overflow-hidden border-b border-ink-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_75%_at_50%_-25%,rgba(15,164,87,0.18),transparent_70%)]" />

        <div className="relative mx-auto grid max-w-6xl animate-fade-up items-center gap-10 px-4 py-16 lg:grid-cols-2">
          <div>
            <Link
              href="/cars"
              className="text-sm text-gray-500 transition hover:text-ink"
            >
              ← All cars
            </Link>
            <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.1em] text-gray-500">
              {car.brand} · {car.body_type} · {car.fuel_type}
            </p>
            <h1 className="mt-2 text-4xl font-semibold leading-tight text-ink sm:text-5xl">
              {car.model} <span className="font-normal text-gray-400">{car.variant}</span>
            </h1>
            <div className="mt-5 flex items-baseline gap-3">
              <p className="tabular text-2xl font-semibold text-ink">
                {formatINR(car.base_price)}
              </p>
              <p className="text-sm text-gray-500">ex-showroom, before pool discount</p>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-gray-400">
              Pledge below and we&apos;ll group you with other Delhi buyers going
              for this model — the bigger the pool, the harder we can negotiate.
            </p>
          </div>

          <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-3xl border border-ink-soft bg-gradient-to-b from-surface-hover to-surface shadow-elevate">
            <div className="pointer-events-none absolute inset-x-0 -top-20 h-48 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08),transparent_70%)]" />
            {car.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={car.image_url}
                alt={`${car.brand} ${car.model}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <CarSilhouette className="relative h-28 w-auto text-gray-500" />
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-2">
        <JoinPoolForm
          carModelId={car.id}
          cities={cities}
          months={months}
          isLoggedIn={Boolean(profile)}
        />

        <div>
          <h2 className="text-lg font-semibold text-ink">Open pools for this car</h2>
          {pools.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-ink-soft bg-surface p-5 text-sm leading-relaxed text-gray-400">
              No open pool yet — pledge and you&apos;ll start the first one for
              this model.
            </p>
          ) : (
            <div className="stagger mt-4 flex flex-col gap-4">
              {pools.map((pool) => (
                <PoolCard key={pool.id} pool={pool} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
