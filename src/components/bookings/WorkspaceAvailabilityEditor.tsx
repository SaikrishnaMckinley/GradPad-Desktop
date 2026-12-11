"use client";

import { Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DEFAULT_OPEN_DAYS,
  WEEKDAY_KEYS,
  WEEKDAY_LABELS,
  type WeekdayKey,
} from "@/lib/bookings/default-schedule";
import { cn } from "@/lib/utils/cn";

export type WorkspaceScheduleValue = {
  openDays: WeekdayKey[];
  openingTime: string;
  closingTime: string;
  slotDurationMinutes: number;
};

export const DEFAULT_WORKSPACE_SCHEDULE: WorkspaceScheduleValue = {
  openDays: [...DEFAULT_OPEN_DAYS],
  openingTime: "09:00",
  closingTime: "17:00",
  slotDurationMinutes: 60,
};

const SLOT_OPTIONS = [30, 60, 90, 120];

type Props = {
  value: WorkspaceScheduleValue;
  onChange: (next: WorkspaceScheduleValue) => void;
};

export function WorkspaceAvailabilityEditor({ value, onChange }: Props) {
  function toggleDay(day: WeekdayKey) {
    const open = value.openDays.includes(day)
      ? value.openDays.filter((d) => d !== day)
      : [...value.openDays, day];
    onChange({ ...value, openDays: open.sort((a, b) => WEEKDAY_KEYS.indexOf(a) - WEEKDAY_KEYS.indexOf(b)) });
  }

  return (
    <div className="space-y-4 rounded-xl border border-border/80 bg-page-secondary/30 p-4">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-primary" />
        <p className="text-sm font-semibold">Availability & slots</p>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">Open days</p>
        <div className="flex flex-wrap gap-1.5">
          {WEEKDAY_KEYS.map((day) => {
            const on = value.openDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={cn(
                  "min-w-[3rem] rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
                  on
                    ? "bg-primary-light text-primary ring-1 ring-primary-border"
                    : "bg-card text-muted-foreground hover:border-primary/30",
                )}
              >
                {WEEKDAY_LABELS[day]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Opens</span>
          <Input
            type="time"
            value={value.openingTime}
            onChange={(e) => onChange({ ...value, openingTime: e.target.value })}
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Closes</span>
          <Input
            type="time"
            value={value.closingTime}
            onChange={(e) => onChange({ ...value, closingTime: e.target.value })}
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Slot length</span>
          <select
            className="h-10 w-full rounded-xl border border-input-border bg-card px-3 text-sm"
            value={value.slotDurationMinutes}
            onChange={(e) =>
              onChange({ ...value, slotDurationMinutes: Number(e.target.value) || 60 })
            }
          >
            {SLOT_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m} minutes
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Members book in {value.slotDurationMinutes}-minute blocks between these hours on selected days.
      </p>
    </div>
  );
}