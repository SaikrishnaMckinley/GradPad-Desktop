"use client";

import { useEffect } from "react";

/**
 * Local dev: Stripe may still land on development.gradpad.io until api-staging
 * honors success_redirect_url. Set NEXT_PUBLIC_STRIPE_RETURN_ORIGIN_OVERRIDE=http://localhost:3000
 * in .env.local and deploy the same to development.gradpad.io for team testing, or open the
 * success URL on localhost manually.
 */
export function StripeReturnOriginOverride() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.location.pathname.includes("payment-success")) return;

    const explicit = process.env.NEXT_PUBLIC_STRIPE_RETURN_ORIGIN_OVERRIDE?.trim().replace(/\/$/, "");
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
    const localDevTarget =
      explicit ||
      (siteUrl && (siteUrl.includes("localhost") || siteUrl.includes("127.0.0.1"))
        ? siteUrl
        : "");

    const devHosts = new Set(["development.gradpad.io", "development.gradpad.online"]);
    const wrongHost =
      devHosts.has(window.location.hostname) &&
      localDevTarget &&
      window.location.origin !== localDevTarget;

  if (!wrongHost || !localDevTarget) return;

    window.location.replace(
      `${localDevTarget}${window.location.pathname}${window.location.search}`,
    );
  }, []);

  return null;
}