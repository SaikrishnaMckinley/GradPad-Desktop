import { NextResponse } from "next/server";
import { createEventPaymentLinkRaw } from "@/lib/api/event-payments";
import { getSessionProfile } from "@/lib/auth/get-session-profile";
import { buildEventPaymentSuccessRedirectUrl } from "@/lib/events/payment-success-url";
import { siteOrigin } from "@/lib/events/site-url";
import { readStagingActionError } from "@/lib/api/server-fetch";

type Body = {
  ticket_id?: string;
  ticket_quantity?: number;
  has_plus_one?: boolean;
  plus_one_name?: string;
  plus_one_email?: string;
  plus_one_guest?: { full_name: string; email: string };
  coupon_code?: string;
  registration_answers?: Record<string, unknown>;
} & Record<string, unknown>;

export async function POST(
  request: Request,
  context: { params: Promise<{ eventId: string }> },
) {
  const session = await getSessionProfile();
  if (!session?.id) {
    return NextResponse.json({ error: "Sign in to register." }, { status: 401 });
  }

  const { eventId } = await context.params;
  let payload: Body;
  try {
    payload = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const success_redirect_url = buildEventPaymentSuccessRedirectUrl(eventId, session.id);

  const result = await createEventPaymentLinkRaw(eventId, {
    ...payload,
    frontend_base: siteOrigin(),
    success_redirect_url,
  });

  if (!result.ok || !result.data || typeof result.data !== "object") {
    return NextResponse.json(
      { error: readStagingActionError(result) ?? "Could not start checkout." },
      { status: result.status || 502 },
    );
  }

  const data = result.data as Record<string, unknown>;
  const paymentUrl =
    (typeof data.payment_link_url === "string" && data.payment_link_url) ||
    (typeof data.checkout_url === "string" && data.checkout_url) ||
    null;

  if (!paymentUrl) {
    return NextResponse.json({ error: "Stripe checkout URL was not returned." }, { status: 502 });
  }

  return NextResponse.json({ payment_url: paymentUrl });
}