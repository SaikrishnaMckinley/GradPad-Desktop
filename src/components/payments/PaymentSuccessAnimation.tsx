"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Props = {
  className?: string;
  tone?: "success" | "neutral";
};

export function PaymentSuccessAnimation({ className, tone = "success" }: Props) {
  const shell =
    tone === "success"
      ? "bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/30"
      : "bg-gradient-to-br from-primary to-primary/85 shadow-lg shadow-primary/25";
  const ring = tone === "success" ? "bg-emerald-400/25" : "bg-primary/20";

  return (
    <div className={cn("relative mx-auto h-[7.5rem] w-[7.5rem]", className)}>
      <span
        className={cn(
          "absolute inset-0 rounded-full motion-safe:animate-ping",
          ring,
        )}
        aria-hidden
      />
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center rounded-full",
          shell,
          "motion-safe:scale-100 motion-safe:animate-in motion-safe:zoom-in-90 motion-safe:duration-500",
        )}
      >
        <Check className="h-12 w-12 stroke-[3] text-white" strokeWidth={3} aria-hidden />
      </div>
    </div>
  );
}