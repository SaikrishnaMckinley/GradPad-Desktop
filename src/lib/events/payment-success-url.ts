import { SITE_URL } from "@/lib/api/config";

/** Stripe replaces `{CHECKOUT_SESSION_ID}` on redirect (Payment Link after_completion). */
export function buildEventPaymentSuccessRedirectUrl(
  eventId: string,
  userId: string,
  options?: { guestEmail?: string; donation?: boolean },
): string {
  const params = new URLSearchParams({
    event_id: eventId,
    user_id: userId,
    session_id: "{CHECKOUT_SESSION_ID}",
  });
  if (options?.guestEmail?.trim()) {
    params.set("guest_email", options.guestEmail.trim());
  }
  if (options?.donation) params.set("donation", "1");
  const origin = SITE_URL.replace(/\/$/, "");
  return `${origin}/events/${eventId}/payment-success?${params.toString()}`;
}