/** Turn staging/API booking errors into member-friendly copy. */
export function formatBookingActionError(raw: string | null | undefined): string {
  const message = raw?.trim() ?? "";
  if (!message) return "Could not complete your booking. Please try again.";

  if (/no attribute 'slug'/i.test(message)) {
    return (
      "Staging API is still on an old build (Community.slug bug). " +
      "Deploy gradpad-api branch development (commit 373eb4e+) to api-staging, " +
      "wait a few minutes, then use Pay now again."
    );
  }

  const paymentSession = message.match(/Failed to create (?:payment )?session:\s*(.+)/i);
  if (paymentSession) {
    const detail = paymentSession[1].trim();
    if (/no attribute 'slug'/i.test(detail)) {
      return (
        "Staging API is still on an old build (Community.slug bug). " +
        "Deploy gradpad-api development (373eb4e+) to api-staging, then Pay now again."
      );
    }
    if (/payment processing not set up/i.test(detail)) {
      return "This community has not finished payment setup. Contact the community admin.";
    }
    if (detail.length <= 220) return detail;
    return `${detail.slice(0, 200)}…`;
  }

  if (
    /duplicate key|unique constraint|already booked|already exists/i.test(message) ||
    /selected_slots.*already booked/i.test(message)
  ) {
    return (
      "That time is no longer available. Pick another slot, or open Your bookings " +
      "and use Pay now if you already started checkout."
    );
  }

  if (/Payment already completed/i.test(message)) {
    return "This booking is already paid. Open Your bookings to view it.";
  }

  if (/payment processing not set up/i.test(message)) {
    return "This community has not finished payment setup. Contact the community admin.";
  }

  if (/Failed to create booking:/i.test(message)) {
    return formatBookingActionError(message.replace(/^Failed to create booking:\s*/i, ""));
  }

  return message;
}