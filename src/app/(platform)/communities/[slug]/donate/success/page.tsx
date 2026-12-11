import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/PageContainer";
import { PaymentResultCard } from "@/components/payments/PaymentResultCard";
import { verifyDonationSessionRaw } from "@/lib/api/community-donations";
import { getCommunityBySlug } from "@/lib/communities/queries";
import {
  formatDonationAmount,
  toDonationNumber,
} from "@/lib/donations/community-donations";

export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ session_id?: string }>;
};

export default async function DonationSuccessPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { session_id: sessionId } = await searchParams;

  const community = await getCommunityBySlug(slug, null);
  if (!community) notFound();

  let amount: number | null = null;
  let email: string | null = null;

  if (sessionId) {
    const verified = await verifyDonationSessionRaw(sessionId);
    if (verified.ok && verified.data && typeof verified.data === "object") {
      const data = verified.data as Record<string, unknown>;
      amount = toDonationNumber(data.amount) ?? null;
      email = typeof data.donor_email === "string" ? data.donor_email : null;
    }
  }

  return (
    <PageContainer className="flex min-h-[70vh] items-center justify-center">
      <PaymentResultCard
        title="Thank you!"
        description={
          <>
            {amount != null ? (
              <>
                Your <strong>${formatDonationAmount(amount, 2)}</strong> donation to{" "}
                <strong>{community.name}</strong> is on its way.
              </>
            ) : (
              <>Your donation to {community.name} is being confirmed.</>
            )}
            {email ? (
              <>
                {" "}
                A confirmation will be sent to <strong>{email}</strong>.
              </>
            ) : null}
          </>
        }
        actions={[
          {
            href: `/communities/${community.slug}`,
            label: "Back to community",
            variant: "primary",
          },
          { href: "/home", label: "Go to home", variant: "ghost" },
        ]}
      />
    </PageContainer>
  );
}
