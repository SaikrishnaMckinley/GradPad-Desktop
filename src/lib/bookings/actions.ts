"use server";

import { revalidatePath } from "next/cache";
import {
  calculateBookingPriceRaw,
  createBookingRaw,
  confirmBookingPaymentRaw,
} from "@/lib/api/bookings";
import { readStagingActionError } from "@/lib/api/server-fetch";
import { getSessionProfile } from "@/lib/auth/get-session-profile";
import { resolveCommunityId } from "@/lib/communities/api-queries";
import { formatBookingActionError } from "@/lib/bookings/errors";
import { getWorkspaceAvailability } from "@/lib/bookings/queries";
import type { CalculatePriceResult, WorkspaceAvailability } from "@/types/bookings";

function mapCalculatePrice(data: unknown): CalculatePriceResult | null {
  if (!data || typeof data !== "object") return null;
  const row = data as Record<string, unknown>;
  return {
    workspace_id: String(row.workspace_id ?? ""),
    workspace_name: String(row.workspace_name ?? ""),
    booking_date: String(row.booking_date ?? ""),
    selected_slots: Array.isArray(row.selected_slots)
      ? row.selected_slots.map(String)
      : [],
    start_time: String(row.start_time ?? ""),
    end_time: String(row.end_time ?? ""),
    pricing_per_hour: Number(row.pricing_per_hour ?? 0),
    duration_hours: Number(row.duration_hours ?? 0),
    base_price: Number(row.base_price ?? 0),
    discount_percentage: Number(row.discount_percentage ?? 0),
    discount_amount: Number(row.discount_amount ?? 0),
    total_price: Number(row.total_price ?? 0),
    processing_fee: row.processing_fee != null ? Number(row.processing_fee) : undefined,
    total_due: row.total_due != null ? Number(row.total_due) : undefined,
    currency: String(row.currency ?? "usd"),
  };
}

export async function loadWorkspaceAvailabilityAction(
  communitySlug: string,
  workspaceId: string,
  date: string,
): Promise<{ availability: WorkspaceAvailability } | { error: string }> {
  const communityId = await resolveCommunityId(communitySlug);
  if (!communityId) return { error: "Community not found." };
  const availability = await getWorkspaceAvailability(communityId, workspaceId, date);
  if (!availability) return { error: "Could not load availability." };
  return { availability };
}

export async function calculateBookingPriceAction(
  communitySlug: string,
  payload: {
    workspace_id: string;
    booking_date: string;
    selected_slots: string[];
    duration_hours: number;
  },
): Promise<{ pricing: CalculatePriceResult } | { error: string }> {
  const communityId = await resolveCommunityId(communitySlug);
  if (!communityId) return { error: "Community not found." };

  const result = await calculateBookingPriceRaw(communityId, payload);
  if (!result.ok) {
    return {
      error: formatBookingActionError(readStagingActionError(result) ?? "Could not calculate price."),
    };
  }
  const pricing = mapCalculatePrice(result.data);
  if (!pricing) return { error: "Invalid price response." };
  return { pricing };
}

export async function createWorkspaceBookingAction(
  communitySlug: string,
  payload: Record<string, unknown>,
): Promise<{ bookingId: string } | { error: string }> {
  const session = await getSessionProfile();
  if (!session?.id) return { error: "Sign in to book." };

  const communityId = await resolveCommunityId(communitySlug);
  if (!communityId) return { error: "Community not found." };

  const result = await createBookingRaw(communityId, payload);
  if (!result.ok || !result.data || typeof result.data !== "object") {
    return {
      error: formatBookingActionError(readStagingActionError(result) ?? "Could not create booking."),
    };
  }
  const row = result.data as Record<string, unknown>;
  const bookingId = row.id != null ? String(row.id) : "";
  if (!bookingId) return { error: "Booking id missing from API." };

  revalidatePath(`/communities/${communitySlug}/bookings`);
  revalidatePath(`/communities/${communitySlug}/reservations`);

  return { bookingId };
}

export async function confirmWorkspacePaymentAction(
  communitySlug: string,
  sessionId: string,
): Promise<{ ok: true } | { error: string }> {
  const communityId = await resolveCommunityId(communitySlug);
  if (!communityId) return { error: "Community not found." };

  const result = await confirmBookingPaymentRaw(communityId, { session_id: sessionId });
  if (!result.ok) {
    return { error: readStagingActionError(result) ?? "Could not confirm payment." };
  }
  revalidatePath(`/communities/${communitySlug}/bookings`);
  return { ok: true };
}