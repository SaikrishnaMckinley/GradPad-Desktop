import { PaymentResultCard } from "@/components/payments/PaymentResultCard";
import { PageContainer } from "@/components/layout/PageContainer";

export const metadata = {
  title: "Payment successful",
};

type Props = {
  searchParams: Promise<{ session_id?: string }>;
};

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { session_id: sessionId } = await searchParams;

  return (
    <PageContainer className="flex min-h-[70vh] items-center justify-center">
      <PaymentResultCard
        title="Payment received"
        description={
          sessionId ? (
            <>
              Your payment is being confirmed
              {sessionId ? " — this usually takes a few seconds." : "."}
            </>
          ) : (
            <>Your checkout completed. If something looks wrong, contact support.</>
          )
        }
        actions={[
          { href: "/communities", label: "Go to communities", variant: "primary" },
          { href: "/home", label: "Home", variant: "ghost" },
        ]}
      />
    </PageContainer>
  );
}