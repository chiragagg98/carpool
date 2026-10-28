import { getChatLeads } from "@/lib/admin-data";
import { AdminPage, Panel, EmptyRow } from "@/components/admin/AdminPage";

const STATUS_STYLE: Record<string, string> = {
  new: "bg-brand-light text-brand-dark ring-1 ring-brand/30",
  contacted: "bg-ink-soft text-gray-400",
  closed: "bg-ink-soft text-gray-500",
};

function when(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminLeadsPage() {
  const leads = await getChatLeads();

  // null means the query failed — almost always because migration 0011
  // hasn't been run. Say so rather than showing a misleading empty state.
  if (leads === null) {
    return (
      <AdminPage
        title="Chat leads"
        description="Contact details Covi collected from visitors."
      >
        <Panel title="Not available">
          <EmptyRow>
            Couldn&apos;t read chat_leads. Run migration
            0011_chat_leads.sql in the Supabase SQL editor, then reload.
          </EmptyRow>
        </Panel>
      </AdminPage>
    );
  }

  const fresh = leads.filter((l) => l.status === "new").length;

  return (
    <AdminPage
      title="Chat leads"
      description={`${fresh} new of ${leads.length}. People who gave Covi their details in chat — treat them as warm, not as pledges.`}
    >
      <Panel title={`All leads (${leads.length})`}>
        {leads.length === 0 ? (
          <EmptyRow>
            No leads yet. They appear here when someone gives Covi their
            contact details in chat.
          </EmptyRow>
        ) : (
          <div className="divide-y divide-ink-soft">
            {leads.map((lead) => (
              <div key={lead.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-ink">
                        {lead.full_name}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          STATUS_STYLE[lead.status]
                        }`}
                      >
                        {lead.status}
                      </span>
                      {lead.user_id && (
                        <span className="rounded-full border border-ink-soft bg-black px-2 py-0.5 text-[11px] text-gray-400">
                          has account
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-gray-400">
                      {[lead.phone, lead.email, lead.city]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>

                    {lead.interest && (
                      <p className="mt-2 max-w-2xl rounded-lg border border-ink-soft bg-black px-3 py-2 text-xs leading-relaxed text-gray-400">
                        {lead.interest}
                      </p>
                    )}
                  </div>

                  <span className="shrink-0 text-[11px] text-gray-500">
                    {when(lead.created_at)}
                  </span>
                </div>

                {lead.transcript && lead.transcript.length > 0 && (
                  <details className="group mt-3">
                    <summary className="cursor-pointer list-none text-[11px] font-medium text-gray-500 transition hover:text-ink marker:content-none">
                      Show conversation ({lead.transcript.length} messages)
                    </summary>
                    <div className="mt-2 flex flex-col gap-1.5 border-l border-ink-soft pl-3">
                      {lead.transcript.map((turn, i) => (
                        <p key={i} className="text-xs leading-relaxed text-gray-400">
                          <span className="font-medium text-gray-500">
                            {turn.role === "user" ? "Visitor" : "Covi"}:
                          </span>{" "}
                          {turn.text}
                        </p>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </AdminPage>
  );
}
