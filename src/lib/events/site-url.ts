import { SITE_URL } from "@/lib/api/config";

export function siteOrigin(): string {
  return SITE_URL;
}

export function eventCreateReturnPath(communityId: string, payoutSetup?: string) {
  const params = new URLSearchParams({ tab: "event", community: communityId });
  if (payoutSetup) params.set("payout_setup", payoutSetup);
  return `/create?${params.toString()}`;
}