import { PageHeader } from "@/components/PageHeader";
import { LegalDraftNotice } from "@/components/LegalDraftNotice";
import { LegalSection } from "@/components/LegalSection";

export default function TermsPage() {
  return (
    <div>
      <PageHeader
        size="compact"
        eyebrow="Legal"
        title="Terms & conditions"
        subtitle="Last updated: [date]"
      />

      <div className="mx-auto max-w-3xl px-4 py-16">
        <LegalDraftNotice />

        <div className="stagger flex flex-col gap-4">
          <LegalSection heading="What CarPool is">
            CarPool is a demand-aggregation service. We are not a car dealership,
            manufacturer, or broker, and we do not sell vehicles directly. We
            group buyer interest and negotiate bulk discounts with dealerships
            on behalf of a pool of buyers.
          </LegalSection>

          <LegalSection heading="Pledging is not a purchase">
            Pledging interest in a car is free and does not obligate you to buy
            it, and does not guarantee a specific discount, price, or that your
            pool will reach its threshold. You may withdraw a pledge at any time
            before you confirm a purchase.
          </LegalSection>

          <LegalSection heading="Accurate information">
            You agree to provide accurate contact and preference information
            when pledging, since we use it to represent your interest to
            dealerships and to reach you about your pool&apos;s status.
          </LegalSection>

          <LegalSection heading="Dealership transactions">
            Once you accept an offer, the actual sale, financing, warranty, and
            delivery are a transaction directly between you and the dealership,
            governed by that dealership&apos;s own terms. CarPool is not a party
            to that sale.
          </LegalSection>

          <LegalSection heading="Limitation of liability">
            CarPool makes no guarantee that any pool will reach its threshold,
            that a dealership will offer a discount, or as to the final price or
            terms negotiated. [Standard limitation-of-liability language to be
            finalized with counsel.]
          </LegalSection>

          <LegalSection heading="Governing law">
            These terms are governed by the laws of India. [Jurisdiction clause
            to be finalized with counsel.]
          </LegalSection>

          <LegalSection heading="Contact">
            Questions about these terms can be sent to{" "}
            <span className="text-ink">support@carpool.example</span>{" "}
            <span className="text-xs">(replace with your real support address)</span>.
          </LegalSection>
        </div>
      </div>
    </div>
  );
}
