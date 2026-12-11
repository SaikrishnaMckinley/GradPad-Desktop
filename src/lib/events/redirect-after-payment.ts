import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/api/config";

function normalizeOrigin(value: string): string {
  return value.trim().replace(/\/$/, "").toLowerCase();
}

export async function redirectPaymentSuccessToCheckoutOrigin(
  checkoutFrontendBase: string | null | undefined,
  pathWithQuery: string,
): Promise<void> {
  const target = (checkoutFrontendBase || "").trim();
  if (!target) return;

  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("host") ?? "";
  const here = host ? `${proto}://${host}` : SITE_URL;

  if (normalizeOrigin(here) === normalizeOrigin(target)) return;

  redirect(`${target.replace(/\/$/, "")}${pathWithQuery}`);
}