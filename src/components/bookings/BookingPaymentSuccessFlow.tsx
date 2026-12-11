"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Shield } from "lucide-react";
import { PaymentProcessingAnimation } from "@/components/payments/PaymentProcessingAnimation";
import { PaymentResultCard } from "@/components/payments/PaymentResultCard";
import { BookingFlowShell } from "@/components/bookings/BookingFlowShell";
import { confirmWorkspacePaymentClient } from "@/lib/bookings/confirm-payment-client";
import { markBookingPaymentRedirect } from "@/lib/bookings/payment-redirect";

type Props = {
  communitySlug: string;
  sessionId: string;
  bookingId?: string;
};

type Phase = "verify" | "done" | "error";

/** Minimum time on “Payment confirmed / redirecting” before leaving this page. */
const HOLD_SUCCESS_MS = 3000;

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function BookingPaymentSuccessFlow({ communitySlug, sessionId, bookingId }: Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("verify");
  const [error, setError] = useState<string | null>(null);
  const redirected = useRef(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const res = await confirmWorkspacePaymentClient(communitySlug, sessionId);
      if (cancelled) return;

      if (res.status >= 400 || res.error) {
        setError(res.error ?? "We could not confirm your payment yet.");
        setPhase("error");
        return;
      }

      setPhase("done");

      const target = bookingId
        ? `/communities/${communitySlug}/bookings?payment=success&booking_id=${bookingId}`
        : `/communities/${communitySlug}/bookings?payment=success`;

      router.prefetch(target);

      await Promise.all([delay(HOLD_SUCCESS_MS), warmBookingsRoute(target)]);

      if (cancelled || redirected.current) return;
      redirected.current = true;
      markBookingPaymentRedirect();
      router.replace(target);
    })();

    return () => {
      cancelled = true;
    };
  }, [bookingId, communitySlug, router, sessionId]);

  if (phase === "error") {
    return (
      <BookingFlowShell>
        <PaymentResultCard
          title="Almost there"
          description={error ?? "Try opening your bookings again in a moment."}
          tone="neutral"
          actions={[
            {
              href: `/communities/${communitySlug}/bookings`,
              label: "Your bookings",
              variant: "primary",
            },
            {
              href: `/communities/${communitySlug}/reservations`,
              label: "Book a space",
              variant: "ghost",
            },
          ]}
        />
      </BookingFlowShell>
    );
  }

  return (
    <BookingFlowShell>
      <div className="grid w-full max-w-4xl gap-8 md:grid-cols-2 md:items-center">
        <PaymentSuccessAside phase={phase} />
        <PaymentSuccessPanel phase={phase} />
      </div>
    </BookingFlowShell>
  );
}

async function warmBookingsRoute(href: string) {
  try {
    await fetch(href, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      priority: "high",
    });
  } catch {
    /* navigation still proceeds */
  }
}

function PaymentSuccessAside({ phase }: { phase: Phase }) {
  return (
    <div className="space-y-4 text-center md:text-left">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Workspace booking</p>
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        {phase === "done" ? "You're all set" : "Verifying payment"}
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
        {phase === "done"
          ? "Your payment cleared. We're loading your bookings — you'll land there in a moment."
          : "Hang tight while we confirm your payment with Stripe. This usually takes just a few seconds."}
      </p>
      <ul className="mx-auto flex max-w-sm flex-col gap-2 text-left text-sm text-muted-foreground md:mx-0">
        <li className="flex gap-2">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          Encrypted checkout · PCI handled by Stripe
        </li>
        <li className="flex gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          Host approval may follow for some spaces
        </li>
      </ul>
    </div>
  );
}

function PaymentSuccessPanel({ phase }: { phase: Phase }) {
  return (
    <div className="w-full rounded-[24px] border border-border/70 bg-card/95 p-8 shadow-xl backdrop-blur-sm md:p-10">
      <PaymentProcessingAnimation
        step={phase === "done" ? "done" : "verify"}
        size="lg"
        title={phase === "done" ? "Payment confirmed" : "Verifying payment"}
        subtitle={
          phase === "done"
            ? "Redirecting to your bookings…"
            : "Confirming with Stripe…"
        }
      />
    </div>
  );
}