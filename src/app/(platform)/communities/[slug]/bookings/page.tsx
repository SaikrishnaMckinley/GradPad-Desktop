import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { MyBookingsClient } from "@/components/bookings/MyBookingsClient";
import { MyBookingsPendingFallback } from "@/components/bookings/MyBookingsPendingFallback";
import { PageContainer } from "@/components/layout/PageContainer";
import { getApiSessionProfile } from "@/lib/auth/get-api-session-profile";
import { resolveCommunityId } from "@/lib/communities/api-queries";
import { isActiveMember } from "@/lib/communities/permissions";
import { getCommunityBySlug } from "@/lib/communities/queries";
import { isDemoStaticUi } from "@/lib/demo-mode";
import { listMyBookings } from "@/lib/bookings/queries";

type Props = { params: Promise<{ slug: string }> };

export const metadata = { title: "Your bookings" };
export const instant = true;

async function MyBookingsContent({ params }: Props) {
  if (isDemoStaticUi()) redirect("/communities");

  const { slug } = await params;
  const session = await getApiSessionProfile();
  if (!session?.id) {
    redirect(`/login?next=${encodeURIComponent(`/communities/${slug}/bookings`)}`);
  }

  const community = await getCommunityBySlug(slug, session.id);
  if (!community || !isActiveMember(community.membershipStatus)) {
    redirect(`/communities/${slug}`);
  }

  const communityId = await resolveCommunityId(slug);
  if (!communityId) notFound();

  const bookings = await listMyBookings(communityId);

  return (
    <PageContainer>
      <MyBookingsClient communitySlug={slug} communityName={community.name} bookings={bookings} />
    </PageContainer>
  );
}

export default function MyBookingsPage(props: Props) {
  return (
    <Suspense fallback={<MyBookingsPendingFallback />}>
      <MyBookingsContent {...props} />
    </Suspense>
  );
}