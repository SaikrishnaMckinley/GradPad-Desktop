import { NextResponse } from "next/server";
import { createBookingPaymentRaw } from "@/lib/api/bookings";
import { readStagingActionError } from "@/lib/api/server-fetch";
import { getSessionProfile } from "@/lib/auth/get-session-profile";
import { resolveCommunityId } from "@/lib/communities/api-queries";
import {
  buildWorkspacePaymentCancelRedirectUrl,
  buildWorkspacePaymentSuccessRedirectUrl,
} from "@/lib/bookings/payment-success-url";
import { formatBookingActionError } from "@/lib/bookings/errors";
import { siteOrigin } from "@/lib/events/site-url";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const session = await getSessionProfile();
  if (!session?.id) {
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  }

  const { slug } = await context.params;
  const communityId = await resolveCommunityId(slug);
  if (!communityId) {
    return NextResponse.json({ error: "Community not found." }, { status: 404 });
  }

  let body: { booking_id?: string };
  try {
    body = (await request.json()) as { booking_id?: string };
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const bookingId = body.booking_id?.trim();
  if (!bookingId) {
    return NextResponse.json({ error: "booking_id is required." }, { status: 400 });
  }

  const success_redirect_url = buildWorkspacePaymentSuccessRedirectUrl(
    slug,
    bookingId,
    session.id,
  );
  const cancel_redirect_url = buildWorkspacePaymentCancelRedirectUrl(slug, bookingId);

  const result = await createBookingPaymentRaw(communityId, {
    booking_id: bookingId,
    frontend_base: siteOrigin(),
    success_redirect_url,
    cancel_redirect_url,
    success_url: success_redirect_url,
    cancel_url: cancel_redirect_url,
  });

  if (!result.ok || !result.data || typeof result.data !== "object") {
    const raw = readStagingActionError(result) ?? "Could not start checkout.";
    return NextResponse.json(
      {
        error: formatBookingActionError(raw),
        detail: raw,
      },
      { status: result.status || 502 },
    );
  }

  const data = result.data as Record<string, unknown>;
  const checkoutUrl =
    (typeof data.checkout_url === "string" && data.checkout_url) ||
    (typeof data.payment_link_url === "string" && data.payment_link_url) ||
    null;

  if (!checkoutUrl) {
    return NextResponse.json({ error: "Checkout URL was not returned." }, { status: 502 });
  }

  return NextResponse.json({
    checkout_url: checkoutUrl,
    session_id: data.session_id ?? null,
    total_due: data.total_due ?? null,
  });
}