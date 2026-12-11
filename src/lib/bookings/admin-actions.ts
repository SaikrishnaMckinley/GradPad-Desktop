"use server";

import { revalidatePath } from "next/cache";
import {
  approveRejectManageBookingRaw,
  createManageWorkspaceRaw,
  deactivateManageWorkspaceRaw,
  fetchManageBookingsRaw,
  fetchManageWorkspacesRaw,
  patchManageWorkspaceRaw,
} from "@/lib/api/bookings-manage";
import { readStagingActionError } from "@/lib/api/server-fetch";
import { getSessionProfile } from "@/lib/auth/get-session-profile";
import { resolveCommunityId } from "@/lib/communities/api-queries";
import { canManageCommunity } from "@/lib/communities/permissions";
import { getCommunityBySlug } from "@/lib/communities/queries";
import { defaultWorkspaceWeek } from "@/lib/bookings/default-schedule";
import {
  mapManageBookingList,
  mapManageWorkspace,
} from "@/lib/bookings/admin-map";
import type {
  AdminBookingListResult,
  AdminManageWorkspace,
} from "@/types/bookings-admin";

type ManagerGate = { communityId: string } | { error: string };

async function assertManager(communitySlug: string): Promise<ManagerGate> {
  const session = await getSessionProfile();
  if (!session?.id) return { error: "Sign in required." };
  const community = await getCommunityBySlug(communitySlug, session.id);
  if (!community || !canManageCommunity(community.membershipRole)) {
    return { error: "You do not have permission to manage this community." };
  }
  const communityId = await resolveCommunityId(communitySlug);
  if (!communityId) return { error: "Community not found." };
  return { communityId };
}

function gateError(gate: ManagerGate): gate is { error: string } {
  return "error" in gate;
}

export async function listManageWorkspacesAction(
  communitySlug: string,
): Promise<{ workspaces: AdminManageWorkspace[] } | { error: string }> {
  const gate = await assertManager(communitySlug);
  if (gateError(gate)) return { error: gate.error };
  const result = await fetchManageWorkspacesRaw(gate.communityId);
  if (!result.ok) {
    return { error: readStagingActionError(result) ?? "Could not load workspaces." };
  }
  const rows = Array.isArray(result.data) ? result.data : [];
  return {
    workspaces: rows.map(mapManageWorkspace).filter(Boolean) as AdminManageWorkspace[],
  };
}

export async function createManageWorkspaceAction(
  communitySlug: string,
  input: {
    name: string;
    description: string;
    capacity: number;
    pricing_per_hour: number;
    room_type?: string;
  },
): Promise<{ success: string } | { error: string }> {
  const gate = await assertManager(communitySlug);
  if (gateError(gate)) return { error: gate.error };
  const name = input.name.trim();
  if (!name) return { error: "Space name is required." };

  const result = await createManageWorkspaceRaw(gate.communityId, {
    community: gate.communityId,
    name,
    description: input.description.trim(),
    capacity: Math.max(1, input.capacity),
    pricing_per_hour: input.pricing_per_hour,
    room_type: input.room_type?.trim() || "other",
    available_days: defaultWorkspaceWeek(),
    slot_duration_minutes: 60,
    closed_dates: [],
    is_active: true,
  });
  if (!result.ok) {
    return { error: readStagingActionError(result) ?? "Could not create workspace." };
  }
  revalidatePath(`/communities/${communitySlug}/admin`);
  revalidatePath(`/communities/${communitySlug}/reservations`);
  return { success: "Workspace created. Members can book it from Reservations." };
}

export async function setWorkspaceActiveAction(
  communitySlug: string,
  workspaceId: string,
  is_active: boolean,
): Promise<{ success: string } | { error: string }> {
  const gate = await assertManager(communitySlug);
  if (gateError(gate)) return { error: gate.error };
  const result = is_active
    ? await patchManageWorkspaceRaw(gate.communityId, workspaceId, { is_active: true })
    : await deactivateManageWorkspaceRaw(gate.communityId, workspaceId);
  if (!result.ok) {
    return { error: readStagingActionError(result) ?? "Could not update workspace." };
  }
  revalidatePath(`/communities/${communitySlug}/admin`);
  revalidatePath(`/communities/${communitySlug}/reservations`);
  return { success: is_active ? "Workspace activated." : "Workspace deactivated." };
}

export async function listManageBookingsAction(
  communitySlug: string,
  filters?: { status?: string },
): Promise<AdminBookingListResult | { error: string }> {
  const gate = await assertManager(communitySlug);
  if (gateError(gate)) return { error: gate.error };
  const params: Record<string, string> = {};
  if (filters?.status) params.status = filters.status;
  const result = await fetchManageBookingsRaw(gate.communityId, params);
  if (!result.ok) {
    return { error: readStagingActionError(result) ?? "Could not load bookings." };
  }
  return mapManageBookingList(result.data);
}

export async function reviewWorkspaceBookingAction(
  communitySlug: string,
  bookingId: string,
  action: "approve" | "reject",
  rejection_reason?: string,
): Promise<{ success: string } | { error: string }> {
  const gate = await assertManager(communitySlug);
  if (gateError(gate)) return { error: gate.error };
  const body: Record<string, unknown> = { action };
  if (action === "reject" && rejection_reason?.trim()) {
    body.rejection_reason = rejection_reason.trim();
  }
  const result = await approveRejectManageBookingRaw(gate.communityId, bookingId, body);
  if (!result.ok) {
    return { error: readStagingActionError(result) ?? "Could not update booking." };
  }
  revalidatePath(`/communities/${communitySlug}/admin`);
  return { success: action === "approve" ? "Booking approved." : "Booking rejected." };
}