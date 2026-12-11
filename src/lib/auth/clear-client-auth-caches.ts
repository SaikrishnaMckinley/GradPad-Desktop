"use client";

import {
  invalidateEventsCache,
  notifyEventsInvalidate,
} from "@/lib/events/events-cache";
import { clearAllRegistrationStatusCaches } from "@/lib/events/registration-status-cache";

/** Wipe cross-account client caches after sign-in or sign-out. */
export function clearClientAuthCaches() {
  invalidateEventsCache();
  clearAllRegistrationStatusCaches();
  notifyEventsInvalidate();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("gradpad:refresh-shell"));
  }
}