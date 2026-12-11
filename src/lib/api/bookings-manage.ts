import "server-only";

import { serverFetchForm, serverFetchJson, serverFetchPost } from "@/lib/api/server-fetch";

export async function fetchManageWorkspacesRaw(communityId: string) {
  return serverFetchJson<unknown>(`bookings/${communityId}/manage/workspaces/`);
}

export async function createManageWorkspaceRaw(communityId: string, body: Record<string, unknown>) {
  return serverFetchPost<unknown>(`bookings/${communityId}/manage/workspaces/`, body);
}

export async function createManageWorkspaceFormRaw(communityId: string, body: FormData) {
  return serverFetchForm<unknown>(`bookings/${communityId}/manage/workspaces/`, "POST", body);
}

export async function patchManageWorkspaceRaw(
  communityId: string,
  workspaceId: string,
  body: Record<string, unknown>,
) {
  return serverFetchJson<unknown>(`bookings/${communityId}/manage/workspaces/${workspaceId}/`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deactivateManageWorkspaceRaw(communityId: string, workspaceId: string) {
  return serverFetchJson<unknown>(`bookings/${communityId}/manage/workspaces/${workspaceId}/`, {
    method: "DELETE",
  });
}

export async function fetchManageBookingsRaw(
  communityId: string,
  params?: Record<string, string>,
) {
  const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
  return serverFetchJson<unknown>(`bookings/${communityId}/manage/${qs}`);
}

export async function approveRejectManageBookingRaw(
  communityId: string,
  bookingId: string,
  body: Record<string, unknown>,
) {
  return serverFetchPost<unknown>(
    `bookings/${communityId}/manage/${bookingId}/approve-reject/`,
    body,
  );
}