"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, CheckCircle2, ChevronLeft, MapPin, Tag, Users } from "lucide-react";
import { useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { CalendarFlipButton } from "@/components/events/CalendarFlipButton";
import { EventCommunityBreadcrumb } from "@/components/events/EventCommunityBreadcrumb";
import { EventAttendeesCard } from "@/components/events/EventAttendeesCard";
import { EventFreeRegistrationModal } from "@/components/events/EventFreeRegistrationModal";
import { EventViewTicketModal } from "@/components/events/EventViewTicketModal";
import { EventShareLinkButton } from "@/components/events/EventShareLinkButton";
import { ProfileAvatarLink } from "@/components/profile/ProfileAvatarLink";
import { ProfileNameLink } from "@/components/profile/ProfileNameLink";
import { resolveStagingMediaUrl } from "@/lib/api/media-url";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { writeEventDetailCache } from "@/lib/events/events-cache";
import { registerFreeEventAction } from "@/lib/events/actions";
import { formatEventFeedLabels } from "@/lib/events/format-event-datetime";
import { loadEventRegistrationStatus } from "@/lib/events/actions";
import {
  fetchEventRegistrationStatusClient,
  pollEventRegistrationClient,
} from "@/lib/events/registration-status-client";
import { PaymentProcessingAnimation } from "@/components/payments/PaymentProcessingAnimation";
import type { EventAttendeeRosterItem } from "@/lib/events/map-event-attendees";
import type { EventRegistrationTicketView } from "@/lib/events/map-event-tickets";
import type { EventDetailViewModel } from "@/lib/events/map-event-detail";
import {
  readRegistrationStatusCache,
  registrationBelongsToViewer,
  writeRegistrationStatusCache,
} from "@/lib/events/registration-status-cache";
import { CommunityPostPreviewCard } from "@/components/communities/CommunityPostPreviewCard";
import type { FeedPostRow } from "@/lib/posts/map-post";
import { isEventPast } from "@/lib/events/event-timing";
import { cn } from "@/lib/utils/cn";

const FALLBACK = "/images/event-thumb.jpg";

type Props = {
  event: EventDetailViewModel;
  attendees?: EventAttendeeRosterItem[];
  viewerUserId: string;
  viewerName: string;
  viewerEmail: string;
  initialRegistration?: EventRegistrationTicketView | null;
  eventPosts?: FeedPostRow[];
  openTicketOnLoad?: boolean;
  paymentJustCompleted?: boolean;
};

function splitViewerName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Guest", lastName: "" };
  return { firstName: parts[0] ?? "Guest", lastName: parts.slice(1).join(" ") };
}

export function EventDetailClient({
  event,
  attendees = [],
  viewerUserId,
  viewerName,
  viewerEmail,
  initialRegistration = null,
  eventPosts = [],
  openTicketOnLoad = false,
  paymentJustCompleted = false,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registeredQuery = searchParams.get("registered") === "1";
  const checkoutReturn = openTicketOnLoad || paymentJustCompleted || registeredQuery;
  /** Ticket modal auto-opens only on Stripe return — not when browsing an event you already joined. */
  const autoOpenTicketAfterPayment = paymentJustCompleted;

  const [registration, setRegistration] = useState<EventRegistrationTicketView | null>(() => {
    if (event.isOwner) return null;
    if (initialRegistration && registrationBelongsToViewer(initialRegistration, viewerEmail)) {
      return initialRegistration;
    }
    const cached = readRegistrationStatusCache(event.id, viewerUserId);
    if (cached && registrationBelongsToViewer(cached, viewerEmail)) return cached;
    return null;
  });
  const selfCheckInAvailable = event.enableSelfCheckin !== false;
  const freeTicketId =
    event.tickets.find((t) => t.isFree)?.id ?? event.tickets[0]?.id ?? "";
  const { firstName, lastName } = splitViewerName(viewerName);

  const [registerOpen, setRegisterOpen] = useState(false);
  const [viewTicketOpen, setViewTicketOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    registerFreeEventAction.bind(null, event.id, event.isPublic),
    null,
  );
  const [heroSrc, setHeroSrc] = useState(event.imageUrl ?? FALLBACK);
  const [heroFailed, setHeroFailed] = useState(false);
  const { timeLabel, dayLabel } = formatEventFeedLabels(event.startAt);
  const eventHasEnded = isEventPast({ startAt: event.startAt, endAt: event.endAt });
  const [attendeeConfirmed, setAttendeeConfirmed] = useState(() => {
    if (event.isAttendee) return true;
    if (initialRegistration && registrationBelongsToViewer(initialRegistration, viewerEmail)) {
      return true;
    }
    const cached = readRegistrationStatusCache(event.id, viewerUserId);
    if (cached && registrationBelongsToViewer(cached, viewerEmail)) return true;
    return checkoutReturn && Boolean(initialRegistration);
  });
  const refreshRan = useRef(false);

  useEffect(() => {
    refreshRan.current = false;
    if (event.isAttendee) {
      setAttendeeConfirmed(true);
      return;
    }
    const cached = readRegistrationStatusCache(event.id, viewerUserId);
    if (cached && registrationBelongsToViewer(cached, viewerEmail)) {
      setRegistration(cached);
      setAttendeeConfirmed(true);
      return;
    }
    if (!checkoutReturn) {
      setRegistration(null);
      setAttendeeConfirmed(false);
    }
  }, [viewerUserId]); // eslint-disable-line react-hooks/exhaustive-deps -- account switch reset

  const isRegistered =
    attendeeConfirmed ||
    event.isAttendee ||
    (Boolean(registration) && registrationBelongsToViewer(registration, viewerEmail));
  const price =
    event.tickets.find((t) => !t.isFree)?.cost ??
    (event.priceLabel?.startsWith("$")
      ? Number(event.priceLabel.replace("$", ""))
      : 0);
  const isPaid = price > 0;
  const attendingCount =
    event.attendeeCount > 0 ? event.attendeeCount : attendees.length;
  const spotsOpen =
    event.spotsRemaining ??
    (event.capacity != null ? Math.max(event.capacity - attendingCount, 0) : null);
  const spots =
    spotsOpen != null
      ? `${spotsOpen} spots open`
      : event.capacity
        ? `${Math.max(event.capacity - attendingCount, 0)} spots open`
        : "Open capacity";
  const attendanceTile =
    attendingCount > 0
      ? `${attendingCount} attending · ${spots}`
      : `${spots}, ${event.capacity ? "Limited capacity" : "Open registration"}`;

  const calendarEvent = {
    id: event.id,
    title: event.title,
    description: event.description,
    location: event.locationLabel ?? "",
    start_date: event.startDate,
    start_time: event.startTime,
    end_date: event.endDate,
    end_time: event.endTime,
    startAt: event.startAt,
    endAt: event.endAt,
  };

  useEffect(() => {
    setHeroSrc(event.imageUrl ?? FALLBACK);
    setHeroFailed(false);
  }, [event.imageUrl]);

  useEffect(() => {
    if (!viewerUserId) return;
    writeEventDetailCache(event, viewerUserId);
  }, [event, viewerUserId]);

  useEffect(() => {
    if (event.isAttendee) setAttendeeConfirmed(true);
  }, [event.isAttendee]);

  useEffect(() => {
    if (event.isOwner) {
      setRegistration(null);
      writeRegistrationStatusCache(event.id, null, viewerUserId);
      return;
    }
    if (
      initialRegistration &&
      registrationBelongsToViewer(initialRegistration, viewerEmail)
    ) {
      setRegistration(initialRegistration);
      writeRegistrationStatusCache(event.id, initialRegistration, viewerUserId);
      setAttendeeConfirmed(true);
    } else if (!event.isAttendee && !checkoutReturn) {
      setRegistration((prev) => {
        if (prev && registrationBelongsToViewer(prev, viewerEmail)) return prev;
        writeRegistrationStatusCache(event.id, null, viewerUserId);
        return null;
      });
    }
  }, [
    checkoutReturn,
    event.id,
    event.isAttendee,
    event.isOwner,
    initialRegistration,
    viewerEmail,
    viewerUserId,
  ]);

  useLayoutEffect(() => {
    if (event.isOwner) return;

    const cached = readRegistrationStatusCache(event.id, viewerUserId);
    if (!cached || !registrationBelongsToViewer(cached, viewerEmail)) return;

    setRegistration(cached);
    setAttendeeConfirmed(true);
    if (autoOpenTicketAfterPayment) {
      setViewTicketOpen(true);
    }
  }, [
    autoOpenTicketAfterPayment,
    event.id,
    event.isOwner,
    viewerEmail,
    viewerUserId,
  ]);

  useEffect(() => {
    if (event.isOwner || refreshRan.current) return;
    if (!registeredQuery && !openTicketOnLoad && !event.isAttendee) return;

    refreshRan.current = true;
    let cancelled = false;

    void (async () => {
      const client = await pollEventRegistrationClient(event.id, {
        requireQr: false,
        maxAttempts: 16,
        intervalMs: 300,
      });
      if (!cancelled && client) {
        setRegistration(client);
        writeRegistrationStatusCache(event.id, client, viewerUserId);
        setAttendeeConfirmed(true);
        if (autoOpenTicketAfterPayment) setViewTicketOpen(true);
      } else if (!cancelled) {
        const server = await loadEventRegistrationStatus(event.id);
        if (server.registration) {
          setRegistration(server.registration);
          writeRegistrationStatusCache(event.id, server.registration, viewerUserId);
          setAttendeeConfirmed(true);
          if (autoOpenTicketAfterPayment) setViewTicketOpen(true);
        }
      }
      if (!cancelled) router.refresh();
    })();

    return () => {
      cancelled = true;
    };
  }, [
    event.id,
    event.isAttendee,
    event.isOwner,
    autoOpenTicketAfterPayment,
    openTicketOnLoad,
    registeredQuery,
    router,
    viewerUserId,
  ]);

  useEffect(() => {
    if (!autoOpenTicketAfterPayment || !registration) return;
    setViewTicketOpen(true);
  }, [autoOpenTicketAfterPayment, registration]);

  useEffect(() => {
    if (event.isOwner || !paymentJustCompleted) return;
    toast.success("Payment successful — your ticket is ready.");
  }, [event.isOwner, paymentJustCompleted]);

  useEffect(() => {
    if (event.isOwner || !registeredQuery || !isRegistered) return;
    const timer = window.setTimeout(() => {
      router.replace(`/events/${event.id}`, { scroll: false });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [event.id, event.isOwner, isRegistered, registeredQuery, router]);

  useEffect(() => {
    if (state?.error) toast.error(state.error);
    if (state?.success) {
      toast.success(state.success);
      setRegisterOpen(false);
      setAttendeeConfirmed(true);
      void fetchEventRegistrationStatusClient(event.id).then((result) => {
        if (result.registration) {
          setRegistration(result.registration);
          writeRegistrationStatusCache(event.id, result.registration, viewerUserId);
        }
        setViewTicketOpen(true);
        router.refresh();
      });
    }
  }, [event.id, router, state, viewerUserId]);

  const showCheckoutOverlay = checkoutReturn && !isRegistered;

  return (
    <div className="relative space-y-4 md:space-y-6">
      {showCheckoutOverlay ? (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-background/85 px-4 backdrop-blur-[2px]"
          aria-live="polite"
        >
          <div className="w-full max-w-lg rounded-[22px] border border-border/80 bg-card px-8 py-14 shadow-card md:px-12 md:py-16">
            <PaymentProcessingAnimation
              step={paymentJustCompleted ? "done" : "ticket"}
              size="lg"
              subtitle="Loading your ticket…"
            />
          </div>
        </div>
      ) : null}
      <Link
        href="/events"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 px-0 text-xs md:text-sm")}
      >
        <ChevronLeft className="h-3.5 w-3.5 md:h-4 md:w-4" />
        Back to events
      </Link>

      <div className="relative aspect-[21/9] overflow-hidden rounded-xl md:rounded-2xl bg-page-secondary">
        {heroFailed ? (
          <div className="flex h-full min-h-[160px] w-full flex-col items-center justify-center gap-1 px-6 text-center">
            <p className="text-lg font-semibold text-foreground">{event.title}</p>
            <p className="text-sm text-muted-foreground">{event.communityName}</p>
          </div>
        ) : (
          <Image
            src={heroSrc}
            alt={event.title}
            fill
            className="object-cover"
            priority
            unoptimized={heroSrc.startsWith("http")}
            onError={() => {
              if (heroSrc !== FALLBACK) setHeroSrc(FALLBACK);
              else setHeroFailed(true);
            }}
          />
        )}
      </div>

      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4 md:space-y-6">
          <Card className="p-4 shadow-card md:p-6">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-primary md:text-xs">
              {event.isPublic ? "Public event" : "Private event"}
            </p>
            <h1 className="mt-1.5 text-xl font-semibold tracking-tight md:mt-2 md:text-2xl">
              {event.title}
            </h1>
            <EventCommunityBreadcrumb
              communityName={event.communityName}
              communityId={event.communityId}
              className="mt-1"
            />

            <div className="mt-4 grid gap-2 sm:grid-cols-2 md:mt-6 md:gap-3">
              <InfoTile icon={Calendar} label={`${dayLabel}, ${timeLabel}`} />
              <InfoTile icon={MapPin} label={event.locationLabel ?? "Location TBD"} />
              <InfoTile icon={Tag} label={isPaid ? `$${price} ticket price` : "Free"} />
              <InfoTile icon={Users} label={attendanceTile} />
            </div>

            <div className="mt-4 flex flex-wrap items-stretch gap-2 md:mt-6 md:gap-2.5">
              <CalendarFlipButton event={calendarEvent} />
              <EventShareLinkButton eventId={event.id} title={event.title} />
            </div>
          </Card>

          <Card className="p-4 shadow-card md:p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground md:text-sm">
              About the event
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-foreground md:mt-3 md:text-sm">
              {event.description}
            </p>
          </Card>

          <EventAttendeesCard
            attendees={attendees}
            attendeeCount={event.attendeeCount}
            capacity={event.capacity}
            spotsLabel={spots}
          />
        </div>

        <div className="space-y-4 md:space-y-5">
          <Card className="p-4 shadow-card md:p-5">
            {event.isOwner ? (
              <>
                <span className="inline-block rounded-lg bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary">
                  You’re hosting
                </span>
                <p className="mt-3 text-sm text-muted-foreground">
                  Venue QR, guest scanner, and live stats live under Manage — keep this page
                  focused on your ticket and event details.
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  {!eventHasEnded ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setViewTicketOpen(true)}
                    >
                      View ticket
                    </Button>
                  ) : null}
                  <Link
                    href={`/events/${event.id}/manage`}
                    className={cn(buttonVariants(), "w-full")}
                  >
                    Manage event
                  </Link>
                  <Link
                    href={`/events/${event.id}/edit`}
                    className={cn(buttonVariants({ variant: "ghost" }), "w-full text-muted-foreground")}
                  >
                    Update event
                  </Link>
                </div>
              </>
            ) : eventHasEnded ? (
              <>
                <span className="inline-block rounded-lg bg-page-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  Event ended
                </span>
                {event.isAttendee ? (
                  <div className="mt-5 space-y-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      Registered
                    </span>
                    <p className="text-sm text-muted-foreground">
                      This event is over. You can still open your ticket details if you need them.
                    </p>
                    <Button type="button" className="w-full" onClick={() => setViewTicketOpen(true)}>
                      View ticket
                    </Button>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Registration is closed — this event has already ended.
                  </p>
                )}
              </>
            ) : (
              <>
                {event.requiresApproval ? (
                  <span className="inline-block rounded-lg bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary">
                    Requires host approval
                  </span>
                ) : null}

                {isRegistered ? (
                  <RegisteredAttendeePanel
                    selfCheckInAvailable={selfCheckInAvailable}
                    eventId={event.id}
                    onViewTicket={() => setViewTicketOpen(true)}
                  />
                ) : isPaid ? (
                  <>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Choose your ticket and confirm your details on the next step. Payment is
                      processed through secure checkout.
                    </p>
                    <p className="mt-4 text-3xl font-bold">${price.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">Ticket price</p>
                    <Link
                      href={`/events/${event.id}/register`}
                      className={cn(buttonVariants(), "mt-5 w-full")}
                    >
                      Register & pay
                    </Link>
                  </>
                ) : !event.isPublic && event.hasRequested ? (
                  <div className="mt-5 space-y-3">
                    <span className="inline-block rounded-lg bg-page-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                      Request pending
                    </span>
                    <p className="text-sm text-muted-foreground">
                      The host will review your request. You&apos;ll be notified when it&apos;s
                      approved.
                    </p>
                    <Button type="button" className="w-full" disabled>
                      Request pending
                    </Button>
                  </div>
                ) : (
                  <>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {event.requiresApproval
                        ? "Welcome! To join the event, please request approval below."
                        : "Register to attend this event."}
                    </p>
                    {event.isPublic && event.hasRequested ? (
                      <p className="mt-3 text-xs text-muted-foreground">
                        Complete registration below to confirm your spot for this public event.
                      </p>
                    ) : null}
                    <div className="mt-5 rounded-xl border border-border bg-page-secondary/50 p-3 text-sm">
                      <p className="font-medium text-foreground">{viewerName}</p>
                      <p className="text-muted-foreground">{viewerEmail}</p>
                    </div>
                    <Button
                      type="button"
                      className="mt-4 w-full"
                      onClick={() => setRegisterOpen(true)}
                      disabled={!freeTicketId && event.isPublic}
                    >
                      Register
                    </Button>
                  </>
                )}
              </>
            )}
          </Card>

          <Card className="p-4 shadow-card md:p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground md:text-sm">
              Hosted by
            </h3>
            <div className="mt-4 flex items-center gap-3">
              <ProfileAvatarLink
                userId={event.hostUserId}
                src={resolveStagingMediaUrl(event.hostAvatarUrl)}
                alt={event.hostName}
                fallback={event.hostName}
                size="md"
              />
              <div>
                <ProfileNameLink userId={event.hostUserId} className="font-semibold">
                  {event.hostName}
                </ProfileNameLink>
                <p className="text-xs text-muted-foreground">Community organizer</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <section className="space-y-3 md:space-y-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight md:text-lg">Event posts</h2>
          <p className="mt-1 text-xs text-muted-foreground md:text-sm">
            Updates and discussion tied to this event.
          </p>
        </div>
        {eventPosts.length === 0 ? (
          <Card className="p-6 text-center shadow-card md:p-8">
            <p className="text-sm text-muted-foreground">
              No posts for this event yet. Hosts can share updates from the community feed.
            </p>
          </Card>
        ) : (
          <div className="space-y-3 md:space-y-4">
            {eventPosts.map((post) => (
              <CommunityPostPreviewCard
                key={post.id}
                postId={post.id}
                communityId={event.communityId}
                communityName={post.communityName ?? event.communityName}
                channelName={post.channelName}
                authorName={post.authorName}
                authorAvatarUrl={post.authorAvatarUrl}
                authorUserId={post.authorUserId}
                createdAt={post.createdAt}
                title={post.title}
                content={post.content}
                media={post.media}
                canEdit={post.canEdit}
                likesCount={post.likesCount}
                likedByMe={post.likedByMe}
                reactionType={post.reactionType}
                commentAllow={post.commentAllow}
                comments={post.comments}
                shareCount={post.shareCount}
              />
            ))}
          </div>
        )}
      </section>

      <EventFreeRegistrationModal
        open={registerOpen}
        event={event}
        viewerName={viewerName}
        viewerEmail={viewerEmail}
        firstName={firstName}
        lastName={lastName}
        freeTicketId={freeTicketId}
        formAction={formAction}
        pending={pending}
        onClose={() => setRegisterOpen(false)}
      />

      <EventViewTicketModal
        open={viewTicketOpen}
        event={event}
        viewerUserId={viewerUserId}
        viewerName={viewerName}
        viewerEmail={viewerEmail}
        registration={registration}
        onRegistrationUpdate={setRegistration}
        onClose={() => setViewTicketOpen(false)}
      />
    </div>
  );
}

function RegisteredAttendeePanel({
  eventId,
  selfCheckInAvailable,
  onViewTicket,
}: {
  eventId: string;
  selfCheckInAvailable: boolean;
  onViewTicket: () => void;
}) {
  return (
    <div className="mt-5 space-y-3">
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
        Registered
      </span>
      <p className="text-sm text-muted-foreground">
        {selfCheckInAvailable
          ? "Scan the venue check-in QR when you arrive, or show your ticket QR to staff."
          : "Show your ticket QR to staff at the door. Self check-in is off for this event."}
      </p>
      {selfCheckInAvailable ? (
        <Link href={`/events/${eventId}/self-check-in`} className={cn(buttonVariants(), "w-full")}>
          Scan to check in
        </Link>
      ) : null}
      <Button
        type="button"
        variant={selfCheckInAvailable ? "outline" : "primary"}
        className="w-full"
        onClick={onViewTicket}
      >
        View ticket
      </Button>
    </div>
  );
}

function InfoTile({
  icon: Icon,
  label,
}: {
  icon: typeof Calendar;
  label: string;
}) {
  return (
    <div className="flex gap-2 rounded-lg border border-border bg-page-secondary/30 p-2.5 md:gap-3 md:rounded-xl md:p-3">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary md:h-4 md:w-4" />
      <p className="text-xs font-medium leading-snug md:text-sm">{label}</p>
    </div>
  );
}
