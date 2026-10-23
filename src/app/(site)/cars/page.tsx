import Link from "next/link";
import { getCarsGroupedByModel, getCatalogueFacets } from "@/lib/data";
import { ModelCard } from "@/components/ModelCard";
import { PageHeader } from "@/components/PageHeader";
import { CarSilhouette } from "@/components/CarSilhouette";

export default async function CarsPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string; body?: string }>;
}) {
  const { brand, body } = await searchParams;

  const [models, facets] = await Promise.all([
    getCarsGroupedByModel({ brand, bodyType: body }),
    getCatalogueFacets(),
  ]);

  const isFiltered = Boolean(brand || body);
  const hasFacets = facets.brands.length > 0 || facets.bodyTypes.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow={
          <>
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Delhi pilot
          </>
        }
        title="Find your car, then find your pool"
        subtitle="Pick the car you're planning to buy. We'll group you with other Delhi buyers going for the same model and negotiate together."
      />

      <div className="mx-auto max-w-6xl px-4 py-12">
        {hasFacets && (
          <div className="stagger flex flex-wrap items-center gap-2">
            <FilterPill href="/cars" active={!isFiltered}>
              All cars
            </FilterPill>
            {facets.bodyTypes.map((b) => (
              <FilterPill
                key={b}
                href={`/cars?body=${encodeURIComponent(b)}`}
                active={body === b}
              >
                {b}
              </FilterPill>
            ))}
            {facets.brands.map((b) => (
              <FilterPill
                key={b}
                href={`/cars?brand=${encodeURIComponent(b)}`}
                active={brand === b}
              >
                {b}
              </FilterPill>
            ))}
          </div>
        )}

        {models.length === 0 ? (
          <div className="mt-10 flex animate-fade-up flex-col items-center rounded-3xl border border-ink-soft bg-surface px-6 py-16 text-center shadow-elevate">
            <div className="flex h-20 w-28 items-center justify-center rounded-2xl border border-ink-soft bg-black">
              <CarSilhouette className="h-10 w-auto text-gray-500" />
            </div>
            <h2 className="mt-6 text-lg font-semibold text-ink">
              {isFiltered ? "No cars match that filter" : "The catalogue is still being built"}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-400">
              {isFiltered
                ? "Try a different brand or body type — or browse everything we currently have."
                : "We're lining up the first set of models for the Delhi pilot. Check back shortly."}
            </p>
            {isFiltered && (
              <Link
                href="/cars"
                className="mt-6 rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
              >
                View all cars
              </Link>
            )}
          </div>
        ) : (
          <div className="stagger mt-10 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((group) => (
              <ModelCard key={group.key} group={group} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterPill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
        active
          ? "border-brand bg-brand-light text-brand-dark"
          : "border-ink-soft bg-surface text-gray-400 hover:border-brand/40 hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}
