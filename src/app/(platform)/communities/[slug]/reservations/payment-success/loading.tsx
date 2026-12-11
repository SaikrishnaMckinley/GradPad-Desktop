import { PaymentProcessingAnimation } from "@/components/payments/PaymentProcessingAnimation";
import { BookingFlowShell } from "@/components/bookings/BookingFlowShell";
import { PageContainer } from "@/components/layout/PageContainer";

export default function BookingPaymentSuccessLoading() {
  return (
    <PageContainer className="max-w-none p-0 md:p-0">
      <BookingFlowShell>
        <div className="grid w-full max-w-4xl gap-8 md:grid-cols-2 md:items-center">
          <div className="space-y-3 text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Workspace booking</p>
            <h1 className="text-3xl font-bold">Verifying payment</h1>
            <p className="text-sm text-muted-foreground">Confirming your session with Stripe…</p>
          </div>
          <div className="w-full rounded-[24px] border border-border/70 bg-card/95 p-8 shadow-xl md:p-10">
            <PaymentProcessingAnimation step="verify" size="lg" title="Verifying payment" />
          </div>
        </div>
      </BookingFlowShell>
    </PageContainer>
  );
}