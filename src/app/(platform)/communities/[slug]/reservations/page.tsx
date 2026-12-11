import { notFound, redirect } from "next/navigation";
import { WorkspaceListClient } from "@/components/bookings/WorkspaceListClient";
import { PageContainer } from "@/components/layout/PageContainer";
import { resolveCommunityId } from "@/lib/communities/api-queries";
import { getCommunityBySlug } from "@/lib/communities/queries";
import { isDemoStaticUi } from "@/lib/demo-mode";
import { listCommunityWorkspaces } from "@/lib/bookings/queries";
import { getApiSessionProfile } from "@/lib/auth/get-api-session-profile";
import { isActiveMember } from "@/lib/communities/permissions";

type Props = { params: Promise<{ slug: string }> };

export const metadata = { title: "Reservations" };
export const instant = true;

export default async function CommunityReservationsPage({ params }: Props) {
  if (isDemoStaticUi()) {
    redirect("/communities");
  }

  const { slug } = await params;
  const session = await getApiSessionProfile();
  if (!session?.id) {
    redirect(`/login?next=${encodeURIComponent(`/communities/${slug}/reservations`)}`);
  }

  const community = await getCommunityBySlug(slug, session.id);
  if (!community) notFound();
  if (!isActiveMember(community.membershipStatus)) {
    redirect(`/communities/${slug}`);
  }

  const communityId = await resolveCommunityId(slug);
  if (!communityId) notFound();

  const workspaces = await listCommunityWorkspaces(communityId);

  return (
    <PageContainer>
      <WorkspaceListClient
        communitySlug={slug}
        communityName={community.name}
        workspaces={workspaces}
      />
    </PageContainer>
  );
}