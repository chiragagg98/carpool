import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

// Public-facing chrome. Everything a buyer sees sits in this group; the
// admin console is outside it and supplies its own layout.
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
