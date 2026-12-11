"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { BookingDetailDialog } from "@/components/bookings/BookingDetailDialog";
import { BookingPaymentSuccessCelebration } from "@/components/bookings/BookingPaymentSuccessCelebration";
import { startWorkspaceBookingCheckout } from "@/lib/bookings/checkout-client";
import { BookingCheckoutBlockedBanner } from "@/components/bookings/BookingCheckoutBlockedBanner";
import { consumeBookingPaymentRedirect } from "@/lib/bookings/payment-redirect";
import { cn } from "@/lib/utils/cn";
import type { MyBookingItem } from "@/types/bookings";

type Props = {
  communitySlug: string;
  communityName: string;
  bookings: MyBookingItem[];
};

function statusChip(booking: MyBookingItem) {
  if (booking.payment_completed) {
    return { label: "Paid", className: "bg-emerald-500/10 text-emerald-700" };
  }
  if (booking.payment_status === "failed") {
    return { label: "Payment failed", className: "bg-red-500/10 text-red-700" };
  }
  if (booking.status === "pending") {
    return { label: "Awaiting payment", className: "bg-amber-500/10 text-amber-800" };
  }
  return {
    label: booking.status.replace(/_/g, " "),
    className: "bg-page-secondary text-muted-foreground",
  };
}

export function MyBookingsClient({ communitySlug, communityName, bookings }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [payingId, setPayingId] = useState<string | null>(null);
  const [detail, setDetail] = useState<MyBookingItem | null>(null);

  const paymentSuccessParam = searchParams.get("payment") === "success";
  const successBookingId = searchParams.get("booking_id")?.trim() ?? null;
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

  useEffect(() => {
    consumeBookingPaymentRedirect();
    if (paymentSuccessParam) {
      setShowPaymentSuccess(true);
    }
  }, [paymentSuccessParam]);

  const dismissPaymentSuccess = useCallback(() => {
    setShowPaymentSuccess(false);
    router.replace(`/communities/${communitySlug}/bookings`, { scroll: false });
  }, [communitySlug, router]);

  useEffect(() => {
    if (searchParams.get("payment") === "cancelled") {
      toast.message("Checkout cancelled. Finish payment anytime from your booking.");
      router.replace(`/communities/${communitySlug}/bookings`, { scroll: false });
    }
  }, [communitySlug, router, searchParams]);

  const successBooking = useMemo(
    () => (successBookingId ? bookings.find((b) => b.id === successBookingId) : null),
    [bookings, successBookingId],
  );

  const payNow = useCallback(
    async (bookingId: string) => {
      setPayingId(bookingId);
      const result = await startWorkspaceBookingCheckout(communitySlug, bookingId);
      setPayingId(null);
      if ("error" in result) {
        toast.error(
          /staging/i.test(result.error)
            ? "Checkout unavailable until staging API deploys — see the banner above."
            : result.error,
        );
        return;
      }
      window.location.href = result.checkout_url;
    },
    [communitySlug],
  );

  const upcoming = useMemo(
    () => bookings.filter((b) => b.status !== "cancelled" && b.status !== "rejected"),
    [bookings],
  );

  return (
    <div className="space-y-8 pb-10">
      <BookingCheckoutBlockedBanner />

      <BookingPaymentSuccessCelebration
        open={showPaymentSuccess}
        onDismiss={dismissPaymentSuccess}
        workspaceHint={successBooking?.workspace_name}
      />

      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-br from-primary/[0.06] to-transparent p-6 md:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Reservations</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Your bookings</h1>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">{communityName}</p>
        </div>
        <CalendarDays className="pointer-events-none absolute -right-4 -top-4 h-32 w-32 text-primary/10" />
      </div>

      {bookings.length === 0 ? (
        <Card className="border-dashed p-10 text-center">
          <p className="text-muted-foreground">No bookings yet.</p>
          <Link
            href={`/communities/${communitySlug}/reservations`}
            className={cn(buttonVariants({ variant: "default" }), "mt-4")}
          >
            Book a workspace
          </Link>
        </Card>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
          {upcoming.map((b) => {
            const chip = statusChip(b);
            const needsPay =
              !b.payment_completed &&
              b.total_price > 0 &&
              b.status !== "cancelled" &&
              b.status !== "rejected";
            const highlight = paymentSuccessParam && b.id === successBookingId;
            return (
              <li key={b.id}>
                <Card
                  role="button"
                  tabIndex={0}
                  onClick={() => setDetail(b)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setDetail(b);
                    }
                  }}
                  className={cn(
                    "group flex cursor-pointer flex-col gap-4 border-border/80 p-4 shadow-sm transition hover:border-primary/30 hover:shadow-md sm:flex-row sm:items-center sm:justify-between md:p-5",
                    highlight && "border-success/40 ring-1 ring-success/25",
                  )}
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-lg font-semibold">{b.workspace_name}</p>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
                          chip.className,
                        )}
                      >
                        {chip.label}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {b.booking_date} · {b.start_time} – {b.end_time}
                    </p>
                    <p className="text-xs text-muted-foreground">{b.duration_hours} hours reserved</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="text-xl font-bold tabular-nums">${b.total_price.toFixed(2)}</p>
                    <div className="flex items-center gap-2">
                      {needsPay ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={payingId === b.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            void payNow(b.id);
                          }}
                        >
                          {payingId === b.id ? "Starting…" : "Pay now"}
                        </Button>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-medium text-primary opacity-70 transition group-hover:opacity-100">
                          Details
                          <ChevronRight className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        href={`/communities/${communitySlug}/reservations`}
        className={cn(buttonVariants({ variant: "outline" }), "border-primary/30")}
      >
        Book another space
      </Link>

      <BookingDetailDialog
        open={detail != null}
        booking={detail}
        paying={detail ? payingId === detail.id : false}
        onClose={() => setDetail(null)}
        onPay={
          detail &&
          !detail.payment_completed &&
          detail.total_price > 0 &&
          detail.status !== "cancelled" &&
          detail.status !== "rejected"
            ? () => void payNow(detail.id)
            : undefined
        }
      />
    </div>
  );
}