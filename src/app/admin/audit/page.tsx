import { getAuditLog } from "@/lib/admin-data";
import { AdminPage, Panel, EmptyRow } from "@/components/admin/AdminPage";

function describe(detail: Record<string, unknown> | null) {
  if (!detail) return null;
  const from = detail.from as string | undefined;
  const to = detail.to as string | undefined;
  if (!from || !to) return null;
  return `${from} → ${to}`;
}

export default async function AdminAuditPage() {
  const entries = await getAuditLog();

  return (
    <AdminPage
      title="Audit log"
      description="Every admin role change, written by a database trigger — it records the change however it was made, including directly in SQL, and can't be edited from the app."
    >
      <Panel title={`Recent activity (${entries.length})`}>
        {entries.length === 0 ? (
          <EmptyRow>No role changes recorded yet.</EmptyRow>
        ) : (
          <div className="divide-y divide-ink-soft">
            {entries.map((e) => {
              const change = describe(e.detail);
              const granted = (e.detail?.to as string) === "admin";
              return (
                <div key={e.id} className="flex gap-3 px-5 py-3.5">
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                      granted ? "bg-brand" : "bg-amber-400"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink">
                      <span className="font-medium">
                        {e.actor?.full_name ?? e.actor?.email ?? "Someone"}
                      </span>{" "}
                      {granted ? "granted admin to" : "removed admin from"}{" "}
                      <span className="font-medium">
                        {e.target?.full_name ??
                          (e.detail?.email as string) ??
                          e.target?.email ??
                          "a user"}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {new Date(e.created_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                      {change && ` · ${change}`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </AdminPage>
  );
}
