import { notFound } from "next/navigation";
import Link from "next/link";
import { getPool, getMyPledgeForPool, getReferralCount } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { formatINR, formatMonth } from "@/lib/format";
import { getBaseUrl } from "@/lib/url";
import { PledgeActions } from "@/components/PledgeActions";
import { JoinPoolForm } from "@/components/JoinPoolForm";
import { ShareReferralLink } from "@/components/ShareReferralLink";
import { PoolProgress } from "@/components/PoolProgress";
import type { PoolStatus } from "@/types/database";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STEPS: { status: PoolStatus; label: string }[] = [
  { status: "collecting", label: "Collecting pledges" },
  { status: "threshold_reached", label: "Threshold reached" },
  { status: "negotiating", label: "Negotiating with dealer" },
  { status: "deal_secured", label: "Deal secured" },
  { status: "completed", label: "Completed" },
];

export default async function PoolDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { id } = await params;
  const { ref } = await searchParams;
  const pool = await getPool(id);
  if (!pool) notFound();

  const profile = await getCurrentProfile();
  const myPledge = profile ? await getMyPledgeForPool(profile.id, pool.id) : null;
  const hasActivePledge = myPledge && myPledge.status !== "withdrawn";

  const referredBy = ref && UUID_RE.test(ref) && ref !== profile?.id ? ref : undefined;
  const referralCount = profile && hasActivePledge ? await getReferralCount(pool.id, profile.id) : 0;
  const shareLink =
    profile && hasActivePledge ? `${await getBaseUrl()}/pools/${pool.id}?ref=${profile.id}` : null;

  const stepIndex = STEPS.findIndex((s) => s.status === pool.status);

  return (
    <div>
      <section className="theme-dark relative overflow-hidden border-b border-ink-soft">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_75%_at_50%_-25%,rgba(15,164,87,0.18),transparent_70%)]" />

        <div className="relative mx-auto max-w-3xl animate-fade-up px-4 py-14">
          <Link
            href={`/cars/${pool.car_model_id}`}
            className="text-sm text-muted transition hover:text-ink"
          >
            ← View car details
          </Link>
          <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
            {pool.city_name} · {formatMonth(pool.target_month)}
          </p>
          <h1 className="mt-2 text-4xl font-semibold leading-tight text-ink">
            {pool.brand} {pool.model}{" "}
            <span className="font-normal text-muted">{pool.variant}</span>
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-12">
      {pool.status === "cancelled" ? (
        <div className="rounded-2xl border border-ink-soft bg-surface p-5 text-sm text-muted">
          This pool was cancelled.
        </div>
      ) : (
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {STEPS.map((step, i) => (
            <div key={step.status} className="flex items-center gap-2">
              <span
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  i <= stepIndex
                    ? "bg-brand text-white shadow-brand"
                    : "border border-ink-soft bg-surface text-muted"
                }`}
              >
                {step.label}
              </span>
              {i < STEPS.length - 1 && <span className="text-muted">→</span>}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="tabular text-3xl font-semibold text-ink">
              {pool.pledge_count}
              {pool.pledge_count < pool.threshold && (
                <span className="text-xl text-muted">/{pool.threshold}</span>
              )}
            </p>
            <p className="mt-0.5 text-sm text-muted">
              {pool.pledge_count === 1 ? "buyer has" : "buyers have"} joined this pool
            </p>
          </div>
          <span className="tabular text-sm text-muted">
            From {formatINR(pool.base_price)}
          </span>
        </div>
        <div className="mt-4">
          <PoolProgress count={pool.pledge_count} threshold={pool.threshold} />
        </div>

        {pool.discount_percent && pool.final_price && (
          <div className="mt-5 rounded-xl border border-brand/25 bg-brand-light p-4 text-sm text-brand-dark">
            Deal secured: <strong>{pool.discount_percent}% off</strong> — final price{" "}
            <strong className="tabular">{formatINR(pool.final_price)}</strong>
          </div>
        )}
      </div>

      <div className="mt-6">
        {!profile ? (
          <div className="rounded-2xl border border-ink-soft bg-surface p-6 text-center">
            <p className="text-sm text-muted">
              Log in to join this pool and lock in the group discount.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-block rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
            >
              Log in to join
            </Link>
          </div>
        ) : !hasActivePledge ? (
          <div className="card overflow-hidden">
            <div className="border-b border-line px-6 pb-4 pt-5">
              <h3 className="text-[17px]">
                Pledge for {pool.city_name}, {formatMonth(pool.target_month)}
              </h3>
              <p className="mt-1 text-sm text-muted">
                Free, and you can withdraw any time before confirming.
              </p>
            </div>
            <JoinPoolForm
              carModelId={pool.car_model_id}
              cities={[{ id: pool.city_id, name: pool.city_name }]}
              months={[
                { value: pool.target_month, label: formatMonth(pool.target_month) },
              ]}
              isLoggedIn
              referredBy={referredBy}
            />
          </div>
        ) : (
          <div className="stagger flex flex-col gap-5">
            <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
              <p className="flex items-center gap-2 text-sm font-medium text-ink">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[11px] text-white">
                  ✓
                </span>
                {myPledge?.status === "confirmed"
                  ? "You've confirmed this purchase."
                  : "You're pledged into this pool."}
              </p>
              {myPledge?.status !== "confirmed" && (
                <div className="mt-4">
                  <PledgeActions poolId={pool.id} showConfirm={pool.status === "deal_secured"} />
                </div>
              )}
            </div>

            {shareLink && (
              <ShareReferralLink link={shareLink} referralCount={referralCount} />
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
