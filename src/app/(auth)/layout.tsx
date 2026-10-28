import { Logo } from "@/components/brand/Logo";
import { CoviFab } from "@/components/brand/CoviFab";
import { isCoviConfigured } from "@/lib/covi-config";

/**
 * Auth sits outside the marketing chrome. design/screens/signup.html has no
 * nav or footer — just the wordmark over a centred split card.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-bg">
      <div className="px-5 py-[22px] md:px-10">
        <Logo tone="dark" />
      </div>
      <div className="flex flex-1 items-center justify-center px-5 pb-10 pt-4 md:px-10">
        {children}
      </div>
      <CoviFab enabled={isCoviConfigured()} />
    </div>
  );
}
