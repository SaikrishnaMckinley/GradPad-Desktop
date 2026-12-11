import { PaymentProcessingAnimation } from "@/components/payments/PaymentProcessingAnimation";
import { PageContainer } from "@/components/layout/PageContainer";

/** Shown instantly on Stripe return — avoids flash of the previous event screen. */
export default function EventPaymentSuccessLoading() {
  return (
    <PageContainer className="flex min-h-[calc(100dvh-5rem)] flex-1 items-center justify-center py-10 md:min-h-[calc(100dvh-4rem)] md:py-16">
      <div className="w-full max-w-lg rounded-[22px] border border-border/80 bg-card px-8 py-14 shadow-card md:px-12 md:py-16">
        <PaymentProcessingAnimation step="verify" size="lg" />
      </div>
    </PageContainer>
  );
}