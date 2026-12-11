export const WEEKDAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type WeekdayKey = (typeof WEEKDAY_KEYS)[number];

export type DaySchedule = {
  is_open: boolean;
  opening_time: string;
  closing_time: string;
};

export const WEEKDAY_LABELS: Record<WeekdayKey, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

export const DEFAULT_OPEN_DAYS: WeekdayKey[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
];

export function buildAvailableDays(
  openDays: WeekdayKey[],
  openingTime: string,
  closingTime: string,
): Record<WeekdayKey, DaySchedule> {
  const open = openingTime || "09:00";
  const close = closingTime || "17:00";
  return Object.fromEntries(
    WEEKDAY_KEYS.map((day) => [
      day,
      {
        is_open: openDays.includes(day),
        opening_time: open,
        closing_time: close,
      },
    ]),
  ) as Record<WeekdayKey, DaySchedule>;
}

export function defaultWorkspaceWeek(): Record<WeekdayKey, DaySchedule> {
  const open = { is_open: true, opening_time: "09:00", closing_time: "17:00" };
  const closed = { is_open: false, opening_time: "09:00", closing_time: "17:00" };
  return {
    monday: { ...open },
    tuesday: { ...open },
    wednesday: { ...open },
    thursday: { ...open },
    friday: { ...open },
    saturday: { ...closed },
    sunday: { ...closed },
  };
}