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