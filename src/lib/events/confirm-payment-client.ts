"use client";

import { apiGet } from "@/lib/api/http";

export async function confirmEventPaymentClient(params: {
  session_id: string;
  event_id?: string;
  user_id?: string;
  guest_email?: string;
}) {
  const search = new URLSearchParams();
  search.set("session_id", params.session_id);
  if (params.event_id) search.set("event_id", params.event_id);
  if (params.user_id) search.set("user_id", params.user_id);
  if (params.guest_email) search.set("guest_email", params.guest_email);
  return apiGet<Record<string, unknown>>(`events/payments/confirm-payment/?${search.toString()}`);
}