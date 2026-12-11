"use client";

import { useSyncExternalStore } from "react";
import { AlertTriangle } from "lucide-react";

const STORAGE_KEY = "gradpad:booking-checkout-staging-blocked";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

function getBlocked() {
  if (typeof sessionStorage === "undefined") return false;
  return sessionStorage.getItem(STORAGE_KEY) === "1";
}

export function markBookingCheckoutStagingBlocked() {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, "1");
  window.dispatchEvent(new Event("storage"));
}

export function clearBookingCheckoutStagingBlocked() {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("storage"));
}

export function BookingCheckoutBlockedBanner() {
  const blocked = useSyncExternalStore(subscribe, getBlocked, () => false);
  if (!blocked) return null;

  return (
    <div
      className="mb-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
      role="status"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">Staging API update in progress</p>
        <p className="mt-1 text-amber-900/90">
          Workspace checkout needs <code className="text-xs">gradpad-api</code> commit{" "}
          <strong>373eb4e+</strong> on api-staging. A deploy was triggered — wait about 10
          minutes, refresh this page, then use <strong>Pay now</strong> on your pending booking
          (do not book the same slots again).
        </p>
        <button
          type="button"
          className="mt-2 text-xs font-medium text-primary underline"
          onClick={() => {
            clearBookingCheckoutStagingBlocked();
            window.location.reload();
          }}
        >
          I deployed / refresh — try again
        </button>
      </div>
    </div>
  );
}