import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// The brand face from design/DESIGN_SPEC.md §2. Weight 800 does most of the
// work in the headings, so the heavy cuts are loaded too.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Covo — Buy together. Pay less.",
  description:
    "Pledge interest in a car with other buyers in Delhi NCR. Once enough people join, we negotiate a bulk discount with the dealership for everyone.",
};

// Deliberately bare: the marketing header/footer live in the (site) group
// so the admin console can render its own full-height chrome instead.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-bg text-ink">{children}</body>
    </html>
  );
}
