import Link from "next/link";
import { getAllPledgesDetailed } from "@/lib/admin-data";
import { formatINR, formatMonth } from "@/lib/format";
import { AdminPage, Panel, EmptyRow } from "@/components/admin/AdminPage";

const STATUS_STYLE: Record<string, string> = {
  pledged: "bg-ink-soft text-gray-400",
  confirmed: "bg-brand-light text-brand-dark ring-1 ring-brand/30",
  withdrawn: "bg-ink-soft text-gray-500 line-through",
};

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-ink-soft bg-black px-2 py-0.5 text-[11px] text-gray-400">
      {children}
    </span>
  );
}

export default async function AdminPledgesPage() {
  const pledges = await getAllPledgesDetailed();
  const active = pledges.filter((p) => p.status !== "withdrawn");

  return (
    <AdminPage
      title="Pledges"
      description={`${active.length} active across all pools. Contact details are shown for negotiating — share with a dealership only after a buyer accepts an offer.`}
    >
      <Panel title={`All pledges (${pledges.length})`}>
        {pledges.length === 0 ? (
          <EmptyRow>No pledges yet.</EmptyRow>
        ) : (
          <div className="divide-y divide-ink-soft">
            {pledges.map((p) => (
              <div key={p.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-ink">
                        {p.profile?.full_name ?? "Unnamed buyer"}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          STATUS_STYLE[p.status]
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {p.profile?.email}
                      {p.profile?.phone && ` · +91 ${p.profile.phone}`}
                      {p.pincode && ` · PIN ${p.pincode}`}
                    </p>
                  </div>

                  {p.pool && (
                    <Link
                      href={`/admin/pools/${p.pool.id}`}
                      className="shrink-0 text-right transition hover:opacity-80"
                    >
                      <p className="text-sm text-ink">
                        {p.pool.brand} {p.pool.model}{" "}
                        <span className="text-gray-400">{p.pool.variant}</span>
                      </p>
                      <p className="text-xs text-gray-500">
                        {p.pool.city_name} · {formatMonth(p.pool.target_month)}
                      </p>
                    </Link>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {p.needs_financing === true && <Tag>Needs financing</Tag>}
                  {p.needs_financing === false && <Tag>No financing</Tag>}
                  {p.has_exchange === true && <Tag>Has exchange</Tag>}
                  {p.referred_by_user_id && <Tag>Referred</Tag>}
                  {p.current_quote && (
                    <span className="rounded-full border border-brand/30 bg-brand-light px-2 py-0.5 text-[11px] font-medium text-brand-dark">
                      Quoted {formatINR(p.current_quote)}
                      {p.current_quote_dealer && ` · ${p.current_quote_dealer}`}
                    </span>
                  )}
                </div>

                {p.budget_notes && (
                  <p className="mt-2.5 rounded-lg border border-ink-soft bg-black px-3 py-2 text-xs leading-relaxed text-gray-400">
                    {p.budget_notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </AdminPage>
  );
}
