"use client";

import { markBookingCheckoutStagingBlocked } from "@/components/bookings/BookingCheckoutBlockedBanner";

export type BookingCheckoutResult =
  | { checkout_url: string }
  | { error: string; detail?: string };

export async function startWorkspaceBookingCheckout(
  communitySlug: string,
  bookingId: string,
): Promise<BookingCheckoutResult> {
  const response = await fetch(`/api/communities/${communitySlug}/bookings/create-payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ booking_id: bookingId }),
  });
  const body = (await response.json()) as {
    checkout_url?: string;
    error?: string;
    detail?: string;
  };
  if (!response.ok || !body.checkout_url) {
    const detail = typeof body.detail === "string" ? body.detail : body.error;
    if (detail && /no attribute 'slug'/i.test(detail)) {
      markBookingCheckoutStagingBlocked();
    }
    return {
      error: body.error ?? "Checkout failed.",
      detail,
    };
  }
  return { checkout_url: body.checkout_url };
}