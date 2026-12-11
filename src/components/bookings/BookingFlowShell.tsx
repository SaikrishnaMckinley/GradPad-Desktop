"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  children: ReactNode;
  className?: string;
};

/** Full-height booking checkout / payment return — avoids empty gray gutters. */
export function BookingFlowShell({ children, className }: Props) {
  return (
    <div
      className={cn(
        "relative -mx-4 flex min-h-[calc(100dvh-4.5rem)] w-[calc(100%+2rem)] flex-col md:-mx-6 md:w-[calc(100%+3rem)]",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.08] via-background to-amber-500/[0.06]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, hsl(var(--primary) / 0.12), transparent 45%), radial-gradient(circle at 80% 80%, hsl(var(--primary) / 0.08), transparent 40%)",
        }}
        aria-hidden
      />
      <div className="relative flex flex-1 flex-col items-center justify-center px-4 py-10 md:px-8 md:py-14">
        {children}
      </div>
    </div>
  );
}