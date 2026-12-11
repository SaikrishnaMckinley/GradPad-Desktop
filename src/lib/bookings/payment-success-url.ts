import { SITE_URL } from "@/lib/api/config";

/** Stripe replaces `{CHECKOUT_SESSION_ID}` on redirect. */
export function buildWorkspacePaymentSuccessRedirectUrl(
  communitySlug: string,
  bookingId: string,
  userId: string,
): string {
  const params = new URLSearchParams({
    booking_id: bookingId,
    user_id: userId,
    session_id: "{CHECKOUT_SESSION_ID}",
  });
  const origin = SITE_URL.replace(/\/$/, "");
  return `${origin}/communities/${communitySlug}/reservations/payment-success?${params.toString()}`;
}

export function buildWorkspacePaymentCancelRedirectUrl(
  communitySlug: string,
  bookingId: string,
): string {
  const params = new URLSearchParams({
    payment: "cancelled",
    booking_id: bookingId,
  });
  const origin = SITE_URL.replace(/\/$/, "");
  return `${origin}/communities/${communitySlug}/reservations?${params.toString()}`;
}