import type { EventDetailViewModel } from "@/lib/events/map-event-detail";
import { buildEventsRailPreview } from "@/lib/events/events-rail-preview";
import type { EventsRailPreviewModel } from "@/lib/events/events-rail-preview";
import type { EventListItem } from "@/types/events";

const LIST_KEY_PREFIX = "gradpad:events:list:v1";
const LEGACY_LIST_KEY = LIST_KEY_PREFIX;
const DETAIL_PREFIX = "gradpad:events:detail:";
const MAX_AGE_MS = 1000 * 60 * 30;

export type EventsListCache = {
  savedAt: number;
  viewerUserId?: string;
  joinedEvents: EventListItem[];
  railPreview: EventsRailPreviewModel;
};

type StoredDetail = {
  savedAt: number;
  viewerUserId?: string;
  event: EventDetailViewModel;
};

const listMemory = new Map<string, EventsListCache>();
const detailMemory = new Map<string, EventDetailViewModel>();
let lastDetailKey: string | null = null;

function listStorageKey(viewerUserId: string) {
  return `${LIST_KEY_PREFIX}:${viewerUserId}`;
}

function detailMemoryKey(viewerUserId: string, eventId: string) {
  return `${viewerUserId}:${eventId}`;
}

function detailStorageKey(viewerUserId: string, eventId: string) {
  return `${DETAIL_PREFIX}${viewerUserId}:${eventId}`;
}

function removeLegacyListKey() {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.removeItem(LEGACY_LIST_KEY);
  } catch {
    /* ignore */
  }
}

export function readEventsListCache(viewerUserId?: string | null): EventsListCache | null {
  if (!viewerUserId) return null;

  const mem = listMemory.get(viewerUserId);
  if (mem && Date.now() - mem.savedAt <= MAX_AGE_MS) return mem;

  if (typeof sessionStorage === "undefined") return null;
  try {
    removeLegacyListKey();
    const raw = sessionStorage.getItem(listStorageKey(viewerUserId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EventsListCache & {
      railPreview?: EventsRailPreviewModel | EventListItem[];
    };
    if (parsed.viewerUserId && parsed.viewerUserId !== viewerUserId) return null;
    if (Array.isArray(parsed.railPreview)) {
      parsed.railPreview = buildEventsRailPreview(parsed.joinedEvents ?? []);
    }
    if (Date.now() - parsed.savedAt > MAX_AGE_MS) {
      sessionStorage.removeItem(listStorageKey(viewerUserId));
      listMemory.delete(viewerUserId);
      return null;
    }
    parsed.viewerUserId = viewerUserId;
    listMemory.set(viewerUserId, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function writeEventsListCache(
  viewerUserId: string,
  joinedEvents: EventListItem[],
  railPreview: EventsRailPreviewModel,
) {
  if (!viewerUserId) return;
  const payload: EventsListCache = {
    savedAt: Date.now(),
    viewerUserId,
    joinedEvents,
    railPreview,
  };
  listMemory.set(viewerUserId, payload);
  if (typeof sessionStorage === "undefined") return;
  try {
    removeLegacyListKey();
    sessionStorage.setItem(listStorageKey(viewerUserId), JSON.stringify(payload));
  } catch {
    /* quota */
  }
}

export function readEventDetailCache(
  eventId: string,
  viewerUserId?: string | null,
): EventDetailViewModel | null {
  if (!viewerUserId) return null;

  const memKey = detailMemoryKey(viewerUserId, eventId);
  const mem = detailMemory.get(memKey);
  if (mem) return mem;

  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(detailStorageKey(viewerUserId, eventId));
    if (!raw) {
      const legacyRaw = sessionStorage.getItem(`${DETAIL_PREFIX}${eventId}`);
      if (legacyRaw) {
        sessionStorage.removeItem(`${DETAIL_PREFIX}${eventId}`);
      }
      return null;
    }
    const parsed = JSON.parse(raw) as StoredDetail;
    if (parsed.viewerUserId && parsed.viewerUserId !== viewerUserId) return null;
    if (Date.now() - parsed.savedAt > MAX_AGE_MS) {
      sessionStorage.removeItem(detailStorageKey(viewerUserId, eventId));
      return null;
    }
    detailMemory.set(memKey, parsed.event);
    return parsed.event;
  } catch {
    return null;
  }
}

export function writeEventDetailCache(event: EventDetailViewModel, viewerUserId: string) {
  if (!viewerUserId) return;
  const memKey = detailMemoryKey(viewerUserId, event.id);
  detailMemory.set(memKey, event);
  lastDetailKey = memKey;
  if (typeof sessionStorage === "undefined") return;
  try {
    const stored: StoredDetail = { savedAt: Date.now(), viewerUserId, event };
    sessionStorage.setItem(detailStorageKey(viewerUserId, event.id), JSON.stringify(stored));
    sessionStorage.removeItem(`${DETAIL_PREFIX}${event.id}`);
  } catch {
    /* quota */
  }
}

/** Detail cache for the event id in the URL while the server segment loads. */
export function resolveEventDetailFallback(
  eventId: string,
  viewerUserId?: string | null,
): EventDetailViewModel | null {
  if (!viewerUserId) return null;
  const cached = readEventDetailCache(eventId, viewerUserId);
  if (cached) return cached;
  const memKey = detailMemoryKey(viewerUserId, eventId);
  if (lastDetailKey === memKey) {
    return detailMemory.get(memKey) ?? null;
  }
  return null;
}

export function invalidateEventsCache(eventId?: string, viewerUserId?: string) {
  if (viewerUserId) {
    listMemory.delete(viewerUserId);
    if (typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.removeItem(listStorageKey(viewerUserId));
      } catch {
        /* ignore */
      }
    }
    if (eventId) {
      const memKey = detailMemoryKey(viewerUserId, eventId);
      detailMemory.delete(memKey);
      if (lastDetailKey === memKey) lastDetailKey = null;
      if (typeof sessionStorage !== "undefined") {
        try {
          sessionStorage.removeItem(detailStorageKey(viewerUserId, eventId));
        } catch {
          /* ignore */
        }
      }
    }
    return;
  }

  listMemory.clear();
  removeLegacyListKey();
  if (typeof sessionStorage !== "undefined") {
    try {
      const keys: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key?.startsWith(LIST_KEY_PREFIX)) keys.push(key);
      }
      for (const key of keys) sessionStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }

  if (eventId) {
    for (const key of [...detailMemory.keys()]) {
      if (key.endsWith(`:${eventId}`)) detailMemory.delete(key);
    }
    if (typeof sessionStorage !== "undefined") {
      try {
        const keys: string[] = [];
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i);
          if (key?.startsWith(DETAIL_PREFIX) && key.endsWith(`:${eventId}`)) keys.push(key);
          if (key === `${DETAIL_PREFIX}${eventId}`) keys.push(key);
        }
        for (const key of keys) sessionStorage.removeItem(key);
      } catch {
        /* ignore */
      }
    }
    return;
  }

  detailMemory.clear();
  lastDetailKey = null;
  if (typeof sessionStorage === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key?.startsWith(DETAIL_PREFIX)) keys.push(key);
    }
    for (const key of keys) sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export const EVENTS_INVALIDATE_EVENT = "gradpad:events-invalidate";

export function notifyEventsInvalidate(eventId?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(EVENTS_INVALIDATE_EVENT, { detail: { eventId } }),
  );
}