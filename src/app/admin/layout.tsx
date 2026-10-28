import { requireAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

// The console gets its own full-height shell rather than the marketing
// header/footer — gating happens here so every child page is protected
// even if one forgets to call requireAdmin itself.
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAdmin();

  return (
    // The console keeps its dark SaaS look. The site palette is light-base
    // now, so this scopes the dark token values to the whole console rather
    // than leaving near-black text on a black background.
    <div className="theme-dark flex min-h-screen">
      {/* Sidebar stays put while the content area scrolls. */}
      <div className="sticky top-0 h-screen">
        <AdminSidebar name={profile.full_name} email={profile.email} />
      </div>
      <div className="min-w-0 flex-1 bg-dark">{children}</div>
    </div>
  );
}
