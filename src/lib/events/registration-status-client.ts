"use client";

import { apiGet } from "@/lib/api/http";
import { mapRegistrationStatusPayload } from "@/lib/events/map-event-tickets";
import type { EventRegistrationTicketView } from "@/lib/events/map-event-tickets";

/** Browser fetch — faster than a server action round-trip after Stripe return. */
function registrationReady(
  registration: EventRegistrationTicketView | null,
  options?: { requireQr?: boolean },
): boolean {
  if (!registration || registration.status === "none") return false;
  if (!options?.requireQr) return true;
  const qr =
    registration.qrCode ||
    registration.tickets.find((t) => t.qr_code)?.qr_code ||
    "";
  return Boolean(qr.trim());
}

function waitMs(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

/** After Stripe confirm, registration (and QR) can lag briefly on staging. */
export async function pollEventRegistrationClient(
  eventId: string,
  options?: {
    requireQr?: boolean;
    maxAttempts?: number;
    intervalMs?: number;
  },
): Promise<EventRegistrationTicketView | null> {
  const maxAttempts = options?.maxAttempts ?? 24;
  const intervalMs = options?.intervalMs ?? 400;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const { registration, error } = await fetchEventRegistrationStatusClient(eventId);
    if (error) break;
    if (registrationReady(registration, options)) return registration;
    if (attempt < maxAttempts - 1) await waitMs(intervalMs);
  }
  const last = await fetchEventRegistrationStatusClient(eventId);
  return last.registration;
}

export async function fetchEventRegistrationStatusClient(
  eventId: string,
): Promise<{ registration: EventRegistrationTicketView | null; error: string | null }> {
  try {
    const res = await apiGet<unknown>(`events/payments/registration-status/${eventId}/`);
    if (res.status >= 400) {
      return { registration: null, error: "Could not load your ticket." };
    }
    return {
      registration: mapRegistrationStatusPayload(res.data),
      error: null,
    };
  } catch {
    return { registration: null, error: "Could not load your ticket." };
  }
}