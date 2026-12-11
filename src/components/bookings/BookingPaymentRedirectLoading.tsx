"use client";

import { CheckCircle2 } from "lucide-react";
import { PaymentProcessingAnimation } from "@/components/payments/PaymentProcessingAnimation";
import { BookingFlowShell } from "@/components/bookings/BookingFlowShell";

/** Shown while bookings RSC loads after payment — matches payment-success screen. */
export function BookingPaymentRedirectLoading() {
  return (
    <BookingFlowShell>
      <div className="grid w-full max-w-4xl gap-8 md:grid-cols-2 md:items-center">
        <div className="space-y-4 text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Workspace booking</p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Payment confirmed</h1>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
            Loading your bookings. This only takes a moment.
          </p>
          <p className="inline-flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="h-4 w-4" />
            Stripe payment successful
          </p>
        </div>
        <div className="w-full rounded-[24px] border border-border/70 bg-card/95 p-8 shadow-xl backdrop-blur-sm md:p-10">
          <PaymentProcessingAnimation
            step="done"
            size="lg"
            title="Opening your bookings"
            subtitle="Fetching your reservation details…"
          />
        </div>
      </div>
    </BookingFlowShell>
  );
}