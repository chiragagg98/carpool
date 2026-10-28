import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CoviFab } from "@/components/brand/CoviFab";
import { isCoviConfigured } from "@/lib/covi-config";

// Public-facing chrome. Everything a buyer sees sits in this group; the
// admin console is outside it and supplies its own layout.
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The palette is light-base now (spec §2): white page, grey fills, and
  // dark bands supplied by the sections themselves.
  return (
    <>
      <Header />
      <main className="flex-1 bg-bg">{children}</main>
      <Footer />
      <CoviFab enabled={isCoviConfigured()} />
    </>
  );
}
