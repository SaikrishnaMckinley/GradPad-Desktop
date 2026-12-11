import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { EventDetailClient } from "@/components/events/EventDetailClient";
import { EventStripeSessionRedirect } from "@/components/events/EventStripeSessionRedirect";
import { EventsRouteLoading } from "@/components/events/EventsRouteLoading";
import { PageContainer } from "@/components/layout/PageContainer";
import { getApiSessionProfile } from "@/lib/auth/get-api-session-profile";
import { isDemoStaticUi } from "@/lib/demo-mode";
import { loadEventRegistrationStatus } from "@/lib/events/actions";
import type { EventRegistrationTicketView } from "@/lib/events/map-event-tickets";
import { getShellCommunityContext } from "@/lib/communities/shell-data";
import { enrichEventDetailCommunity } from "@/lib/events/enrich-event-community";
import { getEventAttendeeRoster, getEventDetail, getEventDetailFresh } from "@/lib/events/queries";
import { getEventFeedPosts } from "@/lib/posts/queries";

type Props = {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{
    registered?: string;
    payment?: string;
    session_id?: string;
    event_id?: string;
    user_id?: string;
    guest_email?: string;
  }>;
};

export const instant = true;

export async function generateMetadata({ params }: Props) {
  const { eventId } = await params;
  const event = await getEventDetail(eventId);
  return { title: event?.title ?? "Event" };
}

async function EventDetailContent({ params, searchParams }: Props) {
  if (isDemoStaticUi()) {
    redirect("/events");
  }

  const { eventId } = await params;
  const query = await searchParams;
  const stripeSession = query.session_id?.trim();
  if (stripeSession) {
    const handoff = new URLSearchParams();
    handoff.set("session_id", stripeSession);
    if (query.event_id) handoff.set("event_id", query.event_id);
    else handoff.set("event_id", eventId);
    if (query.user_id) handoff.set("user_id", query.user_id);
    if (query.guest_email) handoff.set("guest_email", query.guest_email);
    redirect(`/events/${eventId}/payment-success?${handoff.toString()}`);
  }
  const afterCheckout = query.registered === "1" || query.payment === "success";
  const profile = await getApiSessionProfile();
  const eventRaw = afterCheckout
    ? (await getEventDetailFresh(eventId)) ?? (await getEventDetail(eventId))
    : await getEventDetail(eventId);
  if (!eventRaw) notFound();

  const { memberships } = profile ? await getShellCommunityContext(profile.id) : { memberships: [] };
  const event = await enrichEventDetailCommunity(eventRaw, memberships);

  const [attendees, eventPosts] = await Promise.all([
    getEventAttendeeRoster(eventId, { isPublic: event.isPublic }),
    getEventFeedPosts(eventId, event.communityName, 50, {
      viewerUserId: profile?.id ?? null,
    }),
  ]);
  if (!profile) redirect(`/events/${eventId}/event-invite`);

  let initialRegistration: EventRegistrationTicketView | null = null;
  if (event.isAttendee || afterCheckout) {
    const reg = await loadEventRegistrationStatus(eventId);
    initialRegistration = reg.registration;
  }
  const optimisticAttendee = afterCheckout && Boolean(initialRegistration);
  const eventForClient =
    optimisticAttendee && !event.isAttendee ? { ...event, isAttendee: true } : event;

  return (
    <PageContainer>
      <EventStripeSessionRedirect eventId={eventId} />
      <Suspense fallback={<EventsRouteLoading />}>
        <EventDetailClient
          key={`${eventId}-${profile!.id}-${afterCheckout ? "paid" : "default"}`}
          event={eventForClient}
          attendees={attendees}
          eventPosts={eventPosts}
          viewerUserId={profile!.id}
          viewerName={profile!.fullName}
          viewerEmail={profile!.email ?? ""}
          initialRegistration={initialRegistration}
          openTicketOnLoad={afterCheckout}
          paymentJustCompleted={query.payment === "success"}
        />
      </Suspense>
    </PageContainer>
  );
}

export default function EventDetailPage(props: Props) {
  return (
    <Suspense fallback={<EventsRouteLoading />}>
      <EventDetailContent {...props} />
    </Suspense>
  );
}
