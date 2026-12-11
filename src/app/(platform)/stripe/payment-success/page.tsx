import { PaymentResultCard } from "@/components/payments/PaymentResultCard";
import { PageContainer } from "@/components/layout/PageContainer";

export const metadata = {
  title: "Payout connected",
};

export default function StripePayoutSuccessPage() {
  return (
    <PageContainer className="flex min-h-[70vh] items-center justify-center">
      <PaymentResultCard
        title="Account connected"
        description={
          <>
            Your payout account is set up. You can close this tab and return to Grad Pad to manage
            paid events.
          </>
        }
        actions={[{ href: "/events", label: "Go to events", variant: "primary" }]}
      />
    </PageContainer>
  );
}