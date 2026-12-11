"use client";

import { cn } from "@/lib/utils/cn";

type Props = {
  timing: "upcoming" | "past";
  onChange: (timing: "upcoming" | "past") => void;
};

export function EventsFeedTimingToggle({ timing, onChange }: Props) {
  return (
    <div className="relative mb-4 flex w-full max-w-md rounded-[12px] bg-page-secondary p-0.5 md:mb-5 md:rounded-[14px] md:p-1">
      <div
        className={cn(
          "absolute inset-y-0.5 w-[calc(50%-0.125rem)] rounded-[9px] bg-card shadow-sm ring-1 ring-border transition-transform duration-300 ease-out md:inset-y-1 md:w-[calc(50%-0.25rem)] md:rounded-[11px]",
          timing === "upcoming" ? "translate-x-0" : "translate-x-full",
        )}
        aria-hidden
      />
      {(["upcoming", "past"] as const).map((mode) => {
        const active = timing === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => onChange(mode)}
            className={cn(
              "relative z-10 flex-1 rounded-[9px] py-2 text-center text-sm font-semibold capitalize transition-colors duration-300 md:rounded-[11px] md:py-2.5",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {mode}
          </button>
        );
      })}
    </div>
  );
}