"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useShellData } from "@/components/layout/ShellDataProvider";
import { PaymentProcessingAnimation } from "@/components/payments/PaymentProcessingAnimation";
import { PaymentResultCard } from "@/components/payments/PaymentResultCard";
import { confirmEventPaymentClient } from "@/lib/events/confirm-payment-client";
import { notifyEventsInvalidate } from "@/lib/events/events-cache";
import { mapRegistrationStatusPayload } from "@/lib/events/map-event-tickets";
import {
  pollEventRegistrationClient,
} from "@/lib/events/registration-status-client";
import { writeRegistrationStatusCache } from "@/lib/events/registration-status-cache";

type Props = {
  eventId: string;
  eventTitle?: string;
  sessionId: string;
  userId?: string;
  guestEmail?: string;
  donation?: boolean;
};

type Phase = "verify" | "ticket" | "done" | "error";

const MIN_PHASE_MS: Record<Exclude<Phase, "error">, number> = {
  verify: 1100,
  ticket: 900,
  done: 1300,
};

function waitAtLeast(startedAt: number, minMs: number) {
  const elapsed = Date.now() - startedAt;
  const remaining = minMs - elapsed;
  if (remaining <= 0) return Promise.resolve();
  return new Promise<void>((resolve) => window.setTimeout(resolve, remaining));
}

export function EventPaymentSuccessFlow({
  eventId,
  eventTitle,
  sessionId,
  userId,
  guestEmail,
}: Props) {
  const router = useRouter();
  const { shellUser } = useShellData();
  const [phase, setPhase] = useState<Phase>("verify");
  const [error, setError] = useState<string | null>(null);
  const redirected = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let redirectTimer: number | undefined;

    const cacheUserId = shellUser.id ?? userId ?? null;

    const goToEvent = () => {
      if (redirected.current) return;
      redirected.current = true;
      router.replace(`/events/${eventId}?registered=1&payment=success`);
      router.refresh();
    };

    void (async () => {
      const verifyStarted = Date.now();
      try {
        const res = await confirmEventPaymentClient({
          session_id: sessionId,
          event_id: eventId,
          user_id: userId,
          guest_email: guestEmail,
        });
        if (cancelled) return;

        if (res.status >= 400) {
          throw new Error("confirm_failed");
        }

        await waitAtLeast(verifyStarted, MIN_PHASE_MS.verify);
        if (cancelled) return;
        setPhase("ticket");

        const ticketStarted = Date.now();
        let registration =
          mapRegistrationStatusPayload(res.data ?? {}) ??
          (await pollEventRegistrationClient(eventId, { requireQr: false }));

        if (!registration?.qrCode) {
          registration = await pollEventRegistrationClient(eventId, {
            requireQr: true,
            maxAttempts: 20,
            intervalMs: 350,
          });
        }

        if (registration) {
          writeRegistrationStatusCache(eventId, registration, cacheUserId);
        }
        notifyEventsInvalidate(eventId);

        await waitAtLeast(ticketStarted, MIN_PHASE_MS.ticket);
        if (cancelled) return;
        setPhase("done");

        const doneStarted = Date.now();
        await waitAtLeast(doneStarted, MIN_PHASE_MS.done);
        if (cancelled) return;

        redirectTimer = window.setTimeout(goToEvent, 120);
      } catch {
        if (cancelled) return;
        setError(
          "We could not confirm your registration yet. Your payment may still be processing.",
        );
        setPhase("error");
      }
    })();

    return () => {
      cancelled = true;
      if (redirectTimer) window.clearTimeout(redirectTimer);
    };
  }, [eventId, guestEmail, router, sessionId, shellUser.id, userId]);

  if (phase === "error") {
    return (
      <PaymentResultCard
        title="Almost there"
        description={error ?? "Try opening your event again in a moment."}
        tone="neutral"
        actions={[
          { href: `/events/${eventId}?registered=1`, label: "View event", variant: "primary" },
          { href: "/events", label: "All events", variant: "ghost" },
        ]}
      />
    );
  }

  const step = phase === "done" ? "done" : phase === "ticket" ? "ticket" : "verify";

  return (
    <div className="w-full max-w-lg rounded-[22px] border border-border/80 bg-card px-8 py-14 shadow-card md:px-12 md:py-16">
      <PaymentProcessingAnimation step={step} size="lg" />
      {eventTitle ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{eventTitle}</span>
        </p>
      ) : null}
    </div>
  );
}