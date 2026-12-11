"use client";

import { MyBookingsSkeleton } from "@/components/bookings/MyBookingsSkeleton";
import { BookingPaymentRedirectLoading } from "@/components/bookings/BookingPaymentRedirectLoading";
import { isBookingPaymentRedirectPending } from "@/lib/bookings/payment-redirect";

export function MyBookingsPendingFallback() {
  if (typeof window !== "undefined" && isBookingPaymentRedirectPending()) {
    return <BookingPaymentRedirectLoading />;
  }
  return <MyBookingsSkeleton />;
}