"use client";

import { Check, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Step = "verify" | "ticket" | "done";

type Props = {
  className?: string;
  step?: Step;
  title?: string;
  subtitle?: string;
  size?: "md" | "lg";
};

const stepCopy: Record<Step, { title: string; subtitle: string }> = {
  verify: {
    title: "Verifying payment",
    subtitle: "Confirming with Stripe…",
  },
  ticket: {
    title: "Issuing your ticket",
    subtitle: "Almost there…",
  },
  done: {
    title: "You’re registered",
    subtitle: "Redirecting to your event…",
  },
};

export function PaymentProcessingAnimation({
  className,
  step = "verify",
  title,
  subtitle,
  size = "md",
}: Props) {
  const copy = stepCopy[step];
  const showCheck = step === "done";
  const ringSize = size === "lg" ? "h-[7.25rem] w-[7.25rem]" : "h-[5.5rem] w-[5.5rem]";
  const iconSize = size === "lg" ? "h-14 w-14" : "h-12 w-12";
  const checkIcon = size === "lg" ? "h-7 w-7" : "h-6 w-6";
  const shieldIcon = size === "lg" ? "h-7 w-7" : "h-6 w-6";

  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      <div className={cn("relative", ringSize)} aria-hidden>
        <span
          className={cn(
            "absolute inset-0 rounded-full border-2 border-primary/20",
            !showCheck && "motion-safe:animate-spin border-t-primary border-r-primary/40",
          )}
        />
        <span className="absolute inset-2 rounded-full bg-gradient-to-b from-primary/5 to-primary/15" />
        <MotionRing />
        <MotionIcon showCheck={showCheck} iconSize={iconSize} checkIcon={checkIcon} shieldIcon={shieldIcon} />
      </div>
      <p className="sr-only">{title ?? copy.title}</p>

      <p
        className={cn(
          "mt-7 font-semibold tracking-tight text-foreground",
          size === "lg" ? "text-lg md:text-xl" : "text-base",
        )}
      >
        {title ?? copy.title}
      </p>
      <p className={cn("mt-1.5 text-muted-foreground", size === "lg" ? "text-base" : "text-sm")}>
        {subtitle ?? copy.subtitle}
      </p>

      <ol className={cn("flex items-center gap-2", size === "lg" ? "mt-8" : "mt-6")} aria-label="Progress">
        {(["verify", "ticket", "done"] as Step[]).map((key) => (
          <li
            key={key}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              key === step ? "w-8 bg-primary" : "w-1.5 bg-border",
              stepIndex(step) > stepIndex(key) && "w-1.5 bg-primary/60",
            )}
          />
        ))}
      </ol>
    </div>
  );
}

function stepIndex(step: Step): number {
  return step === "verify" ? 0 : step === "ticket" ? 1 : 2;
}

function MotionRing() {
  return (
    <svg
      className="absolute inset-0 motion-safe:animate-spin opacity-40 [animation-duration:2s] [animation-direction:reverse]"
      viewBox="0 0 88 88"
      fill="none"
    >
      <circle
        cx="44"
        cy="44"
        r="40"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="8 14"
        className="text-primary/50"
      />
    </svg>
  );
}

function MotionIcon({
  showCheck,
  iconSize,
  checkIcon,
  shieldIcon,
}: {
  showCheck: boolean;
  iconSize: string;
  checkIcon: string;
  shieldIcon: string;
}) {
  return (
    <p
      className={cn(
        "absolute inset-0 flex items-center justify-center",
        showCheck && "motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:duration-300",
      )}
    >
      {showCheck ? (
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30",
            iconSize,
          )}
        >
          <Check className={cn(checkIcon, "stroke-[3]")} aria-hidden />
        </span>
      ) : (
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-card text-primary shadow-sm ring-1 ring-border",
            iconSize,
          )}
        >
          <ShieldCheck className={shieldIcon} strokeWidth={2} aria-hidden />
        </span>
      )}
    </p>
  );
}