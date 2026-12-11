"use client";

import { useLayoutEffect, useState } from "react";
import { PaymentProcessingAnimation } from "@/components/payments/PaymentProcessingAnimation";

/** Stripe sometimes returns to `/events/:id` with session_id — send to payment-success without flashing the event UI. */
export function EventStripeSessionRedirect({ eventId }: { eventId: string }) {
  const [handoff, setHandoff] = useState(false);

  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id")?.trim();
    if (!sessionId) return;

    setHandoff(true);
    const next = new URLSearchParams(params);
    if (!next.get("event_id")) next.set("event_id", eventId);
    window.location.replace(`/events/${eventId}/payment-success?${next.toString()}`);
  }, [eventId]);

  if (!handoff) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-page/95 px-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-[22px] border border-border/80 bg-card px-8 py-12 shadow-card">
        <PaymentProcessingAnimation step="verify" />
      </div>
    </div>
  );
}