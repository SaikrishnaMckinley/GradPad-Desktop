"use client";

import { CheckCircle2, X } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

type Props = {
  open: boolean;
  onDismiss: () => void;
  workspaceHint?: string;
};

export function BookingPaymentSuccessCelebration({ open, onDismiss, workspaceHint }: Props) {
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(t);
  }, [open, onDismiss]);

  if (!open) return null;

  return (
  <div
    className="fixed inset-0 z-[180] flex items-center justify-center p-4"
    role="presentation"
  >
    <button
      type="button"
      className="absolute inset-0 bg-foreground/35 backdrop-blur-[2px]"
      aria-label="Dismiss"
      onClick={onDismiss}
    />
    <div
      role="dialog"
      aria-labelledby="booking-payment-success-title"
      className={cn(
        "relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl",
        "animate-in fade-in zoom-in-95 duration-300",
      )}
    >
      <div className="bg-gradient-to-br from-success-bg via-card to-primary-light/40 px-6 pb-6 pt-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 ring-4 ring-success/10">
          <CheckCircle2 className="h-9 w-9 text-success" strokeWidth={2} />
        </div>
        <h2 id="booking-payment-success-title" className="mt-5 text-xl font-bold tracking-tight">
          Payment successful
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {workspaceHint
            ? `Your reservation for ${workspaceHint} is paid. We'll email you when the host confirms.`
            : "Your workspace reservation is paid. We'll email you when the host confirms."}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-3">
        <p className="text-[11px] text-muted-foreground">Closing automatically…</p>
        <Button type="button" size="sm" variant="outline" className="gap-1" onClick={onDismiss}>
          <X className="h-3.5 w-3.5" />
          Done
        </Button>
      </div>
    </div>
  </div>
  );
}