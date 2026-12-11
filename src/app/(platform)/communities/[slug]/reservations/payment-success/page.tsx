import { PaymentResultCard } from "@/components/payments/PaymentResultCard";
import { BookingPaymentSuccessFlow } from "@/components/bookings/BookingPaymentSuccessFlow";
import { BookingFlowShell } from "@/components/bookings/BookingFlowShell";
import { PageContainer } from "@/components/layout/PageContainer";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    session_id?: string;
    booking_id?: string;
  }>;
};

export async function generateMetadata() {
  return { title: "Completing booking payment" };
}

export default async function BookingPaymentSuccessPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const sessionId = query.session_id?.trim();

  if (!sessionId) {
    return (
      <PageContainer className="max-w-none p-0 md:p-0">
        <BookingFlowShell>
          <PaymentResultCard
            title="Missing payment session"
            description="We could not verify this payment. Return to your bookings and try again."
            tone="neutral"
            actions={[
              { href: `/communities/${slug}/bookings`, label: "Your bookings", variant: "primary" },
            ]}
          />
        </BookingFlowShell>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-none p-0 md:p-0">
      <BookingPaymentSuccessFlow
        communitySlug={slug}
        sessionId={sessionId}
        bookingId={query.booking_id}
      />
    </PageContainer>
  );
}