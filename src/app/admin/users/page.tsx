import Link from "next/link";
import { getUsersForAdmin } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { AdminPage, Panel, EmptyRow } from "@/components/admin/AdminPage";
import { RoleButton } from "@/components/admin/RoleDialog";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const me = await requireAdmin();
  const { q } = await searchParams;
  const { admins, users, totalUsers, isSearching } = await getUsersForAdmin(q);

  return (
    <AdminPage
      title="Users"
      description="Admins are listed in full so the set of people with access stays reviewable. Everyone else is searchable."
      action={
        <Link
          href="/admin/audit"
          className="shrink-0 rounded-lg border border-ink-soft px-4 py-2 text-sm font-medium text-gray-400 transition hover:border-brand hover:text-brand"
        >
          Audit log →
        </Link>
      }
    >
      <Panel title={`Admins (${admins.length})`}>
        <div className="divide-y divide-ink-soft">
          {admins.map((a) => {
            const isSelf = a.id === me.id;
            const isLast = admins.length <= 1;
            return (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium text-ink">
                    {a.full_name ?? "Unnamed"}
                    {isSelf && (
                      <span className="rounded-full bg-brand-light px-2 py-0.5 text-[11px] text-brand-dark">
                        you
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-gray-500">
                    {a.email}
                    {a.phone && ` · +91 ${a.phone}`}
                  </p>
                </div>
                <RoleButton
                  target={{ id: a.id, email: a.email, full_name: a.full_name }}
                  role="user"
                  label="Remove admin"
                  disabled={isSelf || isLast}
                  disabledReason={
                    isSelf ? "Can't change your own role" : "Last admin"
                  }
                />
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="mt-6">
        <Panel title={`Buyers (${totalUsers})`}>
          <form className="border-b border-ink-soft px-5 py-3.5">
            <input
              name="q"
              defaultValue={q ?? ""}
              placeholder="Search by email, name or phone…"
              className="w-full rounded-lg border border-ink-soft bg-black px-3.5 py-2 text-sm text-ink outline-none transition placeholder:text-gray-500 focus:border-brand/60"
            />
          </form>

          {users.length === 0 ? (
            <EmptyRow>
              {isSearching ? `No buyer matches “${q}”.` : "No buyers yet."}
            </EmptyRow>
          ) : (
            <>
              <div className="divide-y divide-ink-soft">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-ink">{u.full_name ?? "Unnamed"}</p>
                      <p className="truncate text-xs text-gray-500">
                        {u.email}
                        {u.phone && ` · +91 ${u.phone}`}
                      </p>
                    </div>
                    <RoleButton
                      target={{ id: u.id, email: u.email, full_name: u.full_name }}
                      role="admin"
                      label="Make admin"
                    />
                  </div>
                ))}
              </div>
              {!isSearching && totalUsers > users.length && (
                <p className="border-t border-ink-soft px-5 py-3 text-xs text-gray-500">
                  Showing the {users.length} most recent of {totalUsers}. Use
                  search to find a specific buyer.
                </p>
              )}
            </>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}
