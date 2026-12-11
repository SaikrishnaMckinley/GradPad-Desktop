import { NextResponse } from "next/server";
import { confirmBookingPaymentRaw } from "@/lib/api/bookings";
import { readStagingActionError } from "@/lib/api/server-fetch";
import { getSessionProfile } from "@/lib/auth/get-session-profile";
import { resolveCommunityId } from "@/lib/communities/api-queries";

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

  let body: { session_id?: string };
  try {
    body = (await request.json()) as { session_id?: string };
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const sessionId = body.session_id?.trim();
  if (!sessionId) {
    return NextResponse.json({ error: "session_id is required." }, { status: 400 });
  }

  const result = await confirmBookingPaymentRaw(communityId, { session_id: sessionId });
  if (!result.ok) {
    return NextResponse.json(
      { error: readStagingActionError(result) ?? "Could not confirm payment." },
      { status: result.status || 502 },
    );
  }

  return NextResponse.json({ ok: true, data: result.data ?? null });
}