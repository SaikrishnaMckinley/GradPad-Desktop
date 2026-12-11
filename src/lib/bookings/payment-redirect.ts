/** Set before navigating to bookings after Stripe; cleared when bookings client mounts. */
export const BOOKING_PAYMENT_REDIRECT_KEY = "gp-booking-payment-redirect";

export function markBookingPaymentRedirect() {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(BOOKING_PAYMENT_REDIRECT_KEY, "1");
}

export function consumeBookingPaymentRedirect(): boolean {
  if (typeof window === "undefined") return false;
  const active = sessionStorage.getItem(BOOKING_PAYMENT_REDIRECT_KEY) === "1";
  if (active) sessionStorage.removeItem(BOOKING_PAYMENT_REDIRECT_KEY);
  return active;
}

export function isBookingPaymentRedirectPending(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(BOOKING_PAYMENT_REDIRECT_KEY) === "1";
}