"use client";

import { Calendar, Clock, CreditCard, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import type { MyBookingItem } from "@/types/bookings";
import { cn } from "@/lib/utils/cn";

type Props = {
  open: boolean;
  booking: MyBookingItem | null;
  onClose: () => void;
  onPay?: () => void;
  paying?: boolean;
};

function statusTone(booking: MyBookingItem) {
  if (booking.payment_completed) return "bg-emerald-500/10 text-emerald-700";
  if (booking.payment_status === "failed") return "bg-red-500/10 text-red-700";
  if (booking.status === "pending") return "bg-amber-500/10 text-amber-800";
  return "bg-page-secondary text-muted-foreground";
}

export function BookingDetailDialog({ open, booking, onClose, onPay, paying }: Props) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || !booking || typeof document === "undefined") return null;

  const needsPay =
    !booking.payment_completed &&
    booking.total_price > 0 &&
    booking.status !== "cancelled" &&
    booking.status !== "rejected";

  const statusLabel = booking.payment_completed
    ? "Paid"
    : booking.payment_status === "failed"
      ? "Payment failed"
      : booking.status.replace(/_/g, " ");

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" className="absolute inset-0 bg-foreground/40" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal
        className="relative z-10 flex max-h-[min(92dvh,640px)] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-card shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Booking</p>
            <h2 className="text-lg font-semibold">{booking.workspace_name}</h2>
          </div>
          <button
            type="button"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-page-secondary"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-4 overflow-y-auto px-5 py-5">
          <span
            className={cn(
              "inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize",
              statusTone(booking),
            )}
          >
            {statusLabel}
          </span>
          <div className="space-y-3 rounded-xl border border-border bg-page-secondary/40 p-4 text-sm">
            <div className="flex gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{booking.booking_date}</span>
            </div>
            <div className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                {booking.start_time} – {booking.end_time} · {booking.duration_hours} hr
              </span>
            </div>
            <div className="flex gap-3">
              <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="font-semibold">${booking.total_price.toFixed(2)}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Host approval may be required after payment. You&apos;ll receive email updates when your
            reservation is confirmed.
          </p>
        </div>
        <div className="flex gap-2 border-t border-border px-5 py-4">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Close
          </Button>
          {needsPay && onPay ? (
            <Button type="button" className="flex-1" disabled={paying} onClick={onPay}>
              {paying ? "Starting…" : "Pay now"}
            </Button>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}