"use client";

export async function confirmWorkspacePaymentClient(communitySlug: string, sessionId: string) {
  const response = await fetch(`/api/communities/${communitySlug}/bookings/confirm-payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId }),
  });
  const data = (await response.json()) as { error?: string; ok?: boolean; data?: unknown };
  return { status: response.status, data: data.data ?? null, error: data.error ?? null };
}