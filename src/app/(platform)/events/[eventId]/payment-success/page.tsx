import { PaymentResultCard } from "@/components/payments/PaymentResultCard";
import { EventPaymentSuccessFlow } from "@/components/events/EventPaymentSuccessFlow";
import { PageContainer } from "@/components/layout/PageContainer";

type Props = {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{
    session_id?: string;
    event_id?: string;
    user_id?: string;
    guest_email?: string;
    donation?: string;
  }>;
};

export async function generateMetadata({ params }: Props) {
  const { eventId } = await params;
  return { title: "Completing registration" };
}

export default async function EventPaymentSuccessPage({ params, searchParams }: Props) {
  const { eventId } = await params;
  const query = await searchParams;
  const sessionId = query.session_id?.trim();

  if (!sessionId) {
    return (
      <PageContainer className="flex min-h-[calc(100dvh-5rem)] flex-1 items-center justify-center py-10 md:min-h-[calc(100dvh-4rem)] md:py-16">
        <PaymentResultCard
          title="Missing payment session"
          description="We could not verify this payment. Return to the event and try again, or contact support."
          tone="neutral"
          actions={[
            { href: `/events/${eventId}`, label: "Back to event", variant: "primary" },
          ]}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="flex min-h-[calc(100dvh-5rem)] flex-1 items-center justify-center py-10 md:min-h-[calc(100dvh-4rem)] md:py-16">
      <EventPaymentSuccessFlow
        eventId={eventId}
        sessionId={sessionId}
        userId={query.user_id}
        guestEmail={query.guest_email}
        donation={query.donation === "1"}
      />
    </PageContainer>
  );
}