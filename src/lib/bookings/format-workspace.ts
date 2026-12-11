import type { WorkspaceListItem } from "@/types/bookings";

const DAY_ORDER = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

function formatHr(time: string) {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hr = h % 12 || 12;
  return m ? `${hr}:${String(m).padStart(2, "0")} ${ampm}` : `${hr} ${ampm}`;
}

export function formatWorkspaceHours(workspace: Pick<WorkspaceListItem, "available_days">): string {
  const days = workspace.available_days || {};
  const open = DAY_ORDER.filter((d) => days[d]?.is_open);
  if (!open.length) return "Hours vary";

  const first = days[open[0]];
  const range = `${formatHr(first?.opening_time ?? "")} – ${formatHr(first?.closing_time ?? "")}`;
  if (open.length === 7) return `Daily · ${range}`;
  if (
    open.length === 5 &&
    ["monday", "tuesday", "wednesday", "thursday", "friday"].every((d) => open.includes(d))
  ) {
    return `Mon–Fri · ${range}`;
  }
  return `${open.map((d) => d.slice(0, 3)).join(", ")} · ${range}`;
}

export function workspaceTypeLabel(roomType: string): string {
  if (!roomType) return "Space";
  return roomType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}