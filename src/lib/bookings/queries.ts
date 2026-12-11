import "server-only";

import {
  fetchAvailableWorkspacesRaw,
  fetchMyBookingsRaw,
  fetchWorkspaceAvailabilityRaw,
  fetchWorkspaceDetailRaw,
} from "@/lib/api/bookings";
import { unwrapList } from "@/lib/api/parse-list";
import { readStagingActionError } from "@/lib/api/server-fetch";
import {
  mapWorkspaceAvailability,
  mapWorkspaceDetail,
  unwrapMyBookings,
  unwrapWorkspaceList,
} from "@/lib/bookings/map-workspace";
import type { MyBookingItem, WorkspaceAvailability, WorkspaceDetail, WorkspaceListItem } from "@/types/bookings";

export async function listCommunityWorkspaces(communityId: string): Promise<WorkspaceListItem[]> {
  const result = await fetchAvailableWorkspacesRaw(communityId);
  if (!result.ok) return [];
  if (Array.isArray(result.data)) return unwrapWorkspaceList(result.data);
  const list = unwrapList(result.data ?? []);
  return unwrapWorkspaceList(list);
}

export async function getWorkspaceDetail(
  communityId: string,
  workspaceId: string,
): Promise<WorkspaceDetail | null> {
  const result = await fetchWorkspaceDetailRaw(communityId, workspaceId);
  if (!result.ok || !result.data || typeof result.data !== "object") return null;
  return mapWorkspaceDetail(result.data as Record<string, unknown>);
}

export async function getWorkspaceAvailability(
  communityId: string,
  workspaceId: string,
  date: string,
): Promise<WorkspaceAvailability | null> {
  const result = await fetchWorkspaceAvailabilityRaw(communityId, workspaceId, date);
  if (!result.ok) return null;
  return mapWorkspaceAvailability(result.data);
}

export async function listMyBookings(communityId: string): Promise<MyBookingItem[]> {
  const result = await fetchMyBookingsRaw(communityId);
  if (!result.ok) return [];
  return unwrapMyBookings(result.data);
}

export function bookingQueryError(result: { ok: boolean; status: number; data: unknown }): string | null {
  if (result.ok) return null;
  return readStagingActionError(result) ?? "Request failed.";
}