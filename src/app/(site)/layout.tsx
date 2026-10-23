import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

// Public-facing chrome. Everything a buyer sees sits in this group; the
// admin console is outside it and supplies its own layout.
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Content runs on a light surface for readability; nav, hero bands and
  // the footer stay dark.
  return (
    <>
      <Header />
      <main className="theme-light flex-1">{children}</main>
      <Footer />
    </>
  );
}
