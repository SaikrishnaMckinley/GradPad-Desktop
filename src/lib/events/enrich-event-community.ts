import "server-only";

import { fetchCommunityDetailRaw } from "@/lib/api/communities";
import { fetchEventDetailRaw } from "@/lib/api/events";
import { extractCommunityFromEventRow } from "@/lib/events/event-community";
import {
  isGenericCommunityLabel,
  resolveEventCommunityLabel,
} from "@/lib/events/event-community";
import type { SidebarCommunity } from "@/types/community";
import type { EventDetailViewModel } from "@/lib/events/map-event-detail";
import type { EventListItem } from "@/types/events";

function applyMembershipLabel(
  event: EventListItem,
  memberships: SidebarCommunity[],
): EventListItem {
  const communityName = resolveEventCommunityLabel(
    event.communityId,
    event.communityName,
    memberships,
  );
  return communityName === event.communityName ? event : { ...event, communityName };
}

export function enrichEventListItemsFromMemberships(
  events: EventListItem[],
  memberships: SidebarCommunity[],
): EventListItem[] {
  return events.map((e) => applyMembershipLabel(e, memberships));
}

export async function enrichEventListItems(
  events: EventListItem[],
  memberships: SidebarCommunity[],
): Promise<EventListItem[]> {
  let enriched = enrichEventListItemsFromMemberships(events, memberships);
  const missingIds = [
    ...new Set(
      enriched
        .filter((e) => isGenericCommunityLabel(e.communityName) && e.communityId)
        .map((e) => e.communityId as string),
    ),
  ];
  if (missingIds.length > 0) {
    const nameById = new Map<string, string>();
    await Promise.all(
      missingIds.map(async (id) => {
        const result = await fetchCommunityDetailRaw(id);
        if (result.ok && result.data) {
          const name = (result.data as { name?: string }).name;
          if (typeof name === "string" && name.trim()) {
            nameById.set(id, name.trim());
          }
        }
      }),
    );

    if (nameById.size > 0) {
      enriched = enriched.map((e) => {
        if (!e.communityId || !isGenericCommunityLabel(e.communityName)) return e;
        const fetched = nameById.get(e.communityId);
        if (!fetched) return e;
        return {
          ...e,
          communityName: resolveEventCommunityLabel(e.communityId, fetched, memberships),
        };
      });
    }
  }

  const needDetail = enriched.filter((e) => isGenericCommunityLabel(e.communityName));
  if (needDetail.length === 0) return enriched;

  const detailByEventId = new Map<string, { id: string | null; name: string | null }>();
  await Promise.all(
    needDetail.map(async (e) => {
      const result = await fetchEventDetailRaw(e.id, { cacheable: true });
      if (!result.ok || !result.data || typeof result.data !== "object") return;
      const extracted = extractCommunityFromEventRow(result.data as Record<string, unknown>);
      detailByEventId.set(e.id, extracted);
    }),
  );

  if (detailByEventId.size === 0) return enriched;

  return enriched.map((e) => {
    if (!isGenericCommunityLabel(e.communityName)) return e;
    const fromDetail = detailByEventId.get(e.id);
    if (!fromDetail) return e;

    const communityId = e.communityId ?? fromDetail.id;
    const communityName = resolveEventCommunityLabel(
      communityId,
      fromDetail.name ?? e.communityName,
      memberships,
    );
    if (
      communityName === e.communityName &&
      (communityId ?? null) === (e.communityId ?? null)
    ) {
      return e;
    }
    return { ...e, communityId, communityName };
  });
}

export async function enrichSingleEventListItem(
  event: EventListItem,
  memberships: SidebarCommunity[],
): Promise<EventListItem> {
  const [one] = await enrichEventListItems([event], memberships);
  return one ?? event;
}

export async function enrichEventDetailCommunity(
  event: EventDetailViewModel,
  memberships: SidebarCommunity[],
): Promise<EventDetailViewModel> {
  const enriched = await enrichSingleEventListItem(event, memberships);
  if (
    enriched.communityName === event.communityName &&
    enriched.communityId === event.communityId
  ) {
    return event;
  }
  return {
    ...event,
    communityId: enriched.communityId,
    communityName: enriched.communityName,
  };
}