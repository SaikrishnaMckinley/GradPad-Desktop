import "server-only";

import { serverFetchJson, serverFetchPost } from "@/lib/api/server-fetch";

export async function fetchAvailableWorkspacesRaw(communityId: string) {
  return serverFetchJson<unknown>(`bookings/${communityId}/workspaces/`);
}

export async function fetchWorkspaceDetailRaw(communityId: string, workspaceId: string) {
  return serverFetchJson<unknown>(`bookings/${communityId}/workspaces/${workspaceId}/`);
}

export async function fetchWorkspaceAvailabilityRaw(
  communityId: string,
  workspaceId: string,
  date: string,
) {
  const qs = new URLSearchParams({ date });
  return serverFetchJson<unknown>(
    `bookings/${communityId}/workspaces/${workspaceId}/availability/?${qs.toString()}`,
  );
}

export async function calculateBookingPriceRaw(
  communityId: string,
  body: Record<string, unknown>,
) {
  return serverFetchPost<unknown>(`bookings/${communityId}/calculate-price/`, body);
}

export async function createBookingRaw(communityId: string, body: Record<string, unknown>) {
  return serverFetchPost<unknown>(`bookings/${communityId}/create/`, body);
}

export async function createBookingPaymentRaw(
  communityId: string,
  body: Record<string, unknown>,
) {
  return serverFetchPost<unknown>(`bookings/${communityId}/payments/create-payment/`, body);
}

export async function confirmBookingPaymentRaw(
  communityId: string,
  body: Record<string, unknown>,
) {
  return serverFetchPost<unknown>(`bookings/${communityId}/payments/payment-success/`, body);
}

export async function fetchMyBookingsRaw(communityId: string) {
  return serverFetchJson<unknown>(`bookings/${communityId}/my-bookings/`);
}