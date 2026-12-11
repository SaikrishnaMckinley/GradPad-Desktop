import type {
  AdminBookingListResult,
  AdminManageBooking,
  AdminManageWorkspace,
} from "@/types/bookings-admin";

export function mapManageWorkspace(row: unknown): AdminManageWorkspace | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  if (!r.id || !r.name) return null;
  return {
    id: String(r.id),
    name: String(r.name),
    room_type: String(r.room_type ?? "other"),
    description: String(r.description ?? ""),
    image: r.image != null ? String(r.image) : null,
    capacity: Number(r.capacity ?? 1),
    is_active: r.is_active !== false,
    pricing_per_hour: String(r.pricing_per_hour ?? "0"),
    slot_duration_minutes: Number(r.slot_duration_minutes ?? 60),
    available_days:
      r.available_days && typeof r.available_days === "object"
        ? (r.available_days as AdminManageWorkspace["available_days"])
        : {},
  };
}

export function mapManageBooking(row: unknown): AdminManageBooking | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  if (!r.id) return null;
  return {
    id: String(r.id),
    workspace_name: String(r.workspace_name ?? "Workspace"),
    workspace_type: String(r.workspace_type ?? ""),
    booking_date: String(r.booking_date ?? ""),
    start_time: String(r.start_time ?? ""),
    end_time: String(r.end_time ?? ""),
    duration_hours: Number(r.duration_hours ?? 0),
    total_price: Number(r.total_price ?? 0),
    full_name: String(r.full_name ?? ""),
    email: String(r.email ?? ""),
    number_of_guests: Number(r.number_of_guests ?? 1),
    status: String(r.status ?? "pending") as AdminManageBooking["status"],
    payment_completed: Boolean(r.payment_completed),
    payment_status: r.payment_status != null ? String(r.payment_status) : null,
    created_at: String(r.created_at ?? ""),
  };
}

export function mapManageBookingList(data: unknown): AdminBookingListResult {
  const empty = {
    bookings: [],
    status_summary: { pending: 0, approved: 0, rejected: 0, completed: 0 },
  };
  if (!data || typeof data !== "object") return empty;
  const r = data as Record<string, unknown>;
  const summary = (r.status_summary as Record<string, number> | undefined) ?? {};
  const list = Array.isArray(r.bookings) ? r.bookings : [];
  return {
    bookings: list.map(mapManageBooking).filter(Boolean) as AdminManageBooking[],
    status_summary: {
      pending: Number(summary.pending ?? 0),
      approved: Number(summary.approved ?? 0),
      rejected: Number(summary.rejected ?? 0),
      completed: Number(summary.completed ?? 0),
    },
  };
}