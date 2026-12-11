"use server";

import { revalidatePath } from "next/cache";
import {
  approveRejectManageBookingRaw,
  createManageWorkspaceFormRaw,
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
import {
  buildAvailableDays,
  defaultWorkspaceWeek,
  WEEKDAY_KEYS,
  type WeekdayKey,
} from "@/lib/bookings/default-schedule";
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

export async function createManageWorkspaceFormAction(
  communitySlug: string,
  formData: FormData,
): Promise<{ success: string } | { error: string }> {
  const gate = await assertManager(communitySlug);
  if (gateError(gate)) return { error: gate.error };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Space name is required." };

  const openDaysRaw = String(formData.get("open_days") ?? "");
  const openDays = openDaysRaw
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter((d): d is WeekdayKey => WEEKDAY_KEYS.includes(d as WeekdayKey));
  if (openDays.length === 0) {
    return { error: "Select at least one open day." };
  }

  const openingTime = String(formData.get("opening_time") ?? "09:00").slice(0, 5);
  const closingTime = String(formData.get("closing_time") ?? "17:00").slice(0, 5);
  const slotDuration = Math.max(15, Number(formData.get("slot_duration_minutes") ?? 60) || 60);
  const available_days = buildAvailableDays(openDays, openingTime, closingTime);

  const image = formData.get("image");
  const hasImage = image instanceof File && image.size > 0;

  const result = hasImage
    ? await (async () => {
        const body = new FormData();
        body.append("community", gate.communityId);
        body.append("name", name);
        body.append("description", String(formData.get("description") ?? "").trim());
        body.append("capacity", String(Math.max(1, Number(formData.get("capacity") ?? 1) || 1)));
        body.append(
          "pricing_per_hour",
          String(Number(formData.get("pricing_per_hour") ?? 0) || 0),
        );
        body.append("room_type", String(formData.get("room_type") ?? "other").trim() || "other");
        body.append("slot_duration_minutes", String(slotDuration));
        body.append("available_days", JSON.stringify(available_days));
        body.append("closed_dates", JSON.stringify([]));
        body.append("is_active", "true");
        body.append("image", image);
        return createManageWorkspaceFormRaw(gate.communityId, body);
      })()
    : await createManageWorkspaceRaw(gate.communityId, {
        community: gate.communityId,
        name,
        description: String(formData.get("description") ?? "").trim(),
        capacity: Math.max(1, Number(formData.get("capacity") ?? 1) || 1),
        pricing_per_hour: Number(formData.get("pricing_per_hour") ?? 0) || 0,
        room_type: String(formData.get("room_type") ?? "other").trim() || "other",
        slot_duration_minutes: slotDuration,
        available_days,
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