import { notFound, redirect } from "next/navigation";
import { WorkspaceReserveClient } from "@/components/bookings/WorkspaceReserveClient";
import { PageContainer } from "@/components/layout/PageContainer";
import { getApiSessionProfile } from "@/lib/auth/get-api-session-profile";
import { resolveCommunityId } from "@/lib/communities/api-queries";
import { isActiveMember } from "@/lib/communities/permissions";
import { getCommunityBySlug } from "@/lib/communities/queries";
import { isDemoStaticUi } from "@/lib/demo-mode";
import { getWorkspaceDetail } from "@/lib/bookings/queries";

type Props = { params: Promise<{ slug: string; workspaceId: string }> };

export const instant = true;

export async function generateMetadata({ params }: Props) {
  const { workspaceId } = await params;
  return { title: "Reserve workspace" };
}

export default async function WorkspaceReservePage({ params }: Props) {
  if (isDemoStaticUi()) redirect("/communities");

  const { slug, workspaceId } = await params;
  const session = await getApiSessionProfile();
  if (!session?.id) {
    redirect(`/login?next=${encodeURIComponent(`/communities/${slug}/reservations/${workspaceId}`)}`);
  }

  const community = await getCommunityBySlug(slug, session.id);
  if (!community || !isActiveMember(community.membershipStatus)) {
    redirect(`/communities/${slug}`);
  }

  const communityId = await resolveCommunityId(slug);
  if (!communityId) notFound();

  const workspace = await getWorkspaceDetail(communityId, workspaceId);
  if (!workspace) notFound();

  return (
    <PageContainer>
      <WorkspaceReserveClient
        communitySlug={slug}
        workspace={workspace}
        viewerName={session.fullName}
        viewerEmail={session.email ?? ""}
      />
    </PageContainer>
  );
}