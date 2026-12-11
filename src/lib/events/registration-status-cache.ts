import type { EventRegistrationTicketView } from "@/lib/events/map-event-tickets";

const PREFIX = "gradpad_event_reg_status_";
const legacyKey = (eventId: string) => `${PREFIX}${eventId}`;
const scopedKey = (userId: string, eventId: string) => `${PREFIX}${userId}_${eventId}`;

export function registrationBelongsToViewer(
  data: EventRegistrationTicketView | null,
  viewerEmail: string,
): boolean {
  if (!data) return false;
  const regEmail = data.registrantEmail?.trim().toLowerCase();
  const viewer = viewerEmail.trim().toLowerCase();
  if (!regEmail || !viewer) return false;
  return regEmail === viewer;
}

export function readRegistrationStatusCache(
  eventId: string,
  userId: string | null | undefined,
): EventRegistrationTicketView | null {
  if (typeof sessionStorage === "undefined" || !userId) return null;
  try {
    const raw = sessionStorage.getItem(scopedKey(userId, eventId));
    if (!raw) return null;
    return JSON.parse(raw) as EventRegistrationTicketView;
  } catch {
    return null;
  }
}

export function writeRegistrationStatusCache(
  eventId: string,
  data: EventRegistrationTicketView | null,
  userId: string | null | undefined,
): void {
  if (typeof sessionStorage === "undefined" || !userId) return;
  try {
    const k = scopedKey(userId, eventId);
    if (!data) {
      sessionStorage.removeItem(k);
      sessionStorage.removeItem(legacyKey(eventId));
      return;
    }
    sessionStorage.setItem(k, JSON.stringify(data));
    sessionStorage.removeItem(legacyKey(eventId));
  } catch {
    /* quota / private mode */
  }
}

/** Drop cached tickets on sign-out so the next account does not inherit them. */
export function clearAllRegistrationStatusCaches(): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k?.startsWith(PREFIX)) keys.push(k);
    }
    for (const k of keys) sessionStorage.removeItem(k);
  } catch {
    /* ignore */
  }
}