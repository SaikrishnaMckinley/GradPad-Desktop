type EventTimes = { startAt: string; endAt: string };

/** Upcoming start → not ended, even if legacy end date was left in the past after an edit. */
export function isEventPast({ startAt, endAt }: EventTimes): boolean {
  const now = Date.now();
  const startMs = new Date(startAt).getTime();
  const endMs = new Date(endAt).getTime();

  if (!Number.isNaN(startMs) && startMs > now) {
    return false;
  }

  if (!Number.isNaN(endMs) && endMs >= startMs) {
    return endMs < now;
  }

  if (!Number.isNaN(startMs)) {
    return startMs < now;
  }

  return false;
}

export function isRegistrationOpen(event: EventTimes): boolean {
  return !isEventPast(event);
}