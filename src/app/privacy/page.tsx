import { PageHeader } from "@/components/PageHeader";
import { LegalDraftNotice } from "@/components/LegalDraftNotice";
import { LegalSection } from "@/components/LegalSection";

export default function PrivacyPage() {
  return (
    <div>
      <PageHeader
        size="compact"
        eyebrow="Legal"
        title="Privacy policy"
        subtitle="Last updated: [date]"
      />

      <div className="mx-auto max-w-3xl px-4 py-16">
        <LegalDraftNotice />

        <div className="stagger flex flex-col gap-4">
          <LegalSection heading="What we collect">
            When you create an account and pledge interest in a car, we collect
            your name, email address, phone number, city, and any notes you add
            about your preferences (such as colour or financing needs).
          </LegalSection>

          <LegalSection heading="How we use it">
            We use this information to run the pooling process: tracking which
            pool you&apos;ve joined, measuring demand for a car in your city and
            month, and contacting you about the status of your pool — for
            example, when it fills up or a deal is secured.
          </LegalSection>

          <LegalSection heading="When we share it with a dealership">
            During pledging and negotiation, we do not share your personal
            contact details with any dealership — the dealership only sees
            aggregate pool numbers. Once you explicitly accept an offer for a
            specific deal, we share the contact and purchase details needed to
            complete that transaction (such as your name, phone number, and
            delivery details) with the relevant dealership.
          </LegalSection>

          <LegalSection heading="Your choices">
            You can withdraw from a pool at any time before confirming a
            purchase, from your dashboard. To request deletion of your account
            and data, contact us at the address below.
          </LegalSection>

          <LegalSection heading="Contact">
            Questions about this policy can be sent to{" "}
            <span className="text-ink">support@carpool.example</span>{" "}
            <span className="text-xs">(replace with your real support address)</span>.
          </LegalSection>
        </div>
      </div>
    </div>
  );
}
