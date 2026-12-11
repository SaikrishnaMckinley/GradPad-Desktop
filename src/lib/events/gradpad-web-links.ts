import { GRADPAD_WEB_URL } from "@/lib/api/config";

/** Full web app URLs for flows not yet ported to desktop (manage / edit). */
export function gradpadWebOrigin(): string {
  return GRADPAD_WEB_URL;
}

/** Public post share links (staging web until desktop has share routes). */
export function gradpadWebShareOrigin(): string {
  return GRADPAD_WEB_URL;
}

export function gradpadWebEventEditUrl(eventId: string): string {
  return `${gradpadWebOrigin()}/events/${eventId}/edit`;
}

export function gradpadWebEventManageUrl(eventId: string, communityId?: string | null): string {
  const base = `${gradpadWebOrigin()}/events/${eventId}/manage`;
  if (!communityId) return base;
  return `${base}?communityId=${encodeURIComponent(communityId)}`;
}