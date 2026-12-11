"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { toDateInputValue } from "@/lib/bookings/format-workspace";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Props = {
  value: string;
  onChange: (isoDate: string) => void;
  minDate?: string;
};

function parseIso(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function WorkspaceBookingCalendar({ value, onChange, minDate }: Props) {
  const selected = parseIso(value);
  const min = minDate ? parseIso(minDate) : new Date();
  min.setHours(0, 0, 0, 0);

  const [viewMonth, setViewMonth] = useState(selected.getMonth());
  const [viewYear, setViewYear] = useState(selected.getFullYear());

  const monthLabel = useMemo(
    () => new Date(viewYear, viewMonth, 1).toLocaleString(undefined, { month: "long", year: "numeric" }),
    [viewMonth, viewYear],
  );

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const items: Array<{ day: number | null; iso?: string }> = [];
    for (let i = 0; i < startPad; i++) items.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toDateInputValue(new Date(viewYear, viewMonth, d));
      items.push({ day: d, iso });
    }
    return items;
  }, [viewMonth, viewYear]);

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  }

  function pickToday() {
    const today = toDateInputValue(new Date());
    onChange(today);
    const t = parseIso(today);
    setViewMonth(t.getMonth());
    setViewYear(t.getFullYear());
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <Button type="button" variant="ghost" size="icon" onClick={prevMonth} aria-label="Previous month">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <p className="text-sm font-semibold">{monthLabel}</p>
        <Button type="button" variant="ghost" size="icon" onClick={nextMonth} aria-label="Next month">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (cell.day == null || !cell.iso) {
            return <div key={`empty-${i}`} className="aspect-square" />;
          }
          const dateObj = parseIso(cell.iso);
          const disabled = dateObj < min;
          const active = cell.iso === value;
          return (
            <button
              key={cell.iso}
              type="button"
              disabled={disabled}
              onClick={() => onChange(cell.iso!)}
              className={cn(
                "aspect-square rounded-xl text-sm font-medium transition-colors",
                disabled && "cursor-not-allowed text-[#d1d5dc]",
                !disabled &&
                  !active &&
                  "text-foreground hover:bg-primary-light/80 hover:text-primary",
                active &&
                  "bg-primary-light font-semibold text-primary ring-2 ring-primary-border shadow-sm",
              )}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex justify-end border-t border-border pt-3">
        <Button type="button" variant="secondary" size="sm" className="text-xs" onClick={pickToday}>
          Today
        </Button>
      </div>
    </div>
  );
}