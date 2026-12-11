"use client";

import { useEffect } from "react";
import { PaymentResultCard } from "@/components/payments/PaymentResultCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { API_BASE_URL } from "@/lib/api/config";

/**
 * Stripe Connect refresh landing — bounces to the API refresh handler (session cookies).
 */
export default function StripeRefreshPage() {
  useEffect(() => {
    const target = `${API_BASE_URL.replace(/\/$/, "")}/events/payments/link-account/refresh/`;
    window.location.replace(target);
  }, []);

  return (
    <PageContainer className="flex min-h-[70vh] items-center justify-center">
      <PaymentResultCard
        title="Continuing payout setup"
        description="Taking you back to Stripe to finish connecting your account…"
        tone="neutral"
      />
    </PageContainer>
  );
}