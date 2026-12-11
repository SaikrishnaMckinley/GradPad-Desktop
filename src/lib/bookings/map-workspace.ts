import { resolveStagingMediaUrl } from "@/lib/api/media-url";
import type {
  WorkspaceAvailability,
  WorkspaceAvailabilitySlot,
  WorkspaceDetail,
  WorkspaceListItem,
  MyBookingItem,
} from "@/types/bookings";

function str(v: unknown): string {
  return typeof v === "string" ? v : v != null ? String(v) : "";
}

export function mapWorkspaceListRow(raw: Record<string, unknown>): WorkspaceListItem | null {
  const id = str(raw.id);
  if (!id) return null;
  return {
    id,
    name: str(raw.name) || "Workspace",
    room_type: str(raw.room_type),
    description: str(raw.description),
    image: resolveStagingMediaUrl(raw.image as string | null) ?? null,
    capacity: Number(raw.capacity ?? 0),
    pricing_per_hour: str(raw.pricing_per_hour) || "0",
    available_days:
      raw.available_days && typeof raw.available_days === "object"
        ? (raw.available_days as WorkspaceListItem["available_days"])
        : undefined,
  };
}

function mapSlot(raw: Record<string, unknown>): WorkspaceAvailabilitySlot {
  return {
    start_time: str(raw.start_time),
    end_time: str(raw.end_time),
    start_time_24h: str(raw.start_time_24h),
    end_time_24h: str(raw.end_time_24h),
    available: Boolean(raw.available),
  };
}

export function mapWorkspaceDetail(raw: Record<string, unknown>): WorkspaceDetail | null {
  const base = mapWorkspaceListRow(raw);
  if (!base) return null;
  const slots = Array.isArray(raw.available_slots)
    ? raw.available_slots
        .filter((s): s is Record<string, unknown> => s != null && typeof s === "object")
        .map(mapSlot)
    : undefined;
  return {
    ...base,
    closed_dates: Array.isArray(raw.closed_dates)
      ? (raw.closed_dates as WorkspaceDetail["closed_dates"])
      : [],
    available_slots: slots,
    slot_duration_minutes:
      typeof raw.slot_duration_minutes === "number" ? raw.slot_duration_minutes : undefined,
    user_membership:
      raw.user_membership && typeof raw.user_membership === "object"
        ? (raw.user_membership as WorkspaceDetail["user_membership"])
        : null,
  };
}

export function mapWorkspaceAvailability(raw: unknown): WorkspaceAvailability | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const slots = Array.isArray(row.slots)
    ? row.slots
        .filter((s): s is Record<string, unknown> => s != null && typeof s === "object")
        .map(mapSlot)
    : [];
  return {
    workspace_id: str(row.workspace_id),
    workspace_name: str(row.workspace_name),
    workspace_image: resolveStagingMediaUrl(row.workspace_image as string | null) ?? null,
    date: str(row.date),
    pricing_per_hour: str(row.pricing_per_hour) || "0",
    capacity: Number(row.capacity ?? 0),
    slots,
  };
}

export function unwrapWorkspaceList(data: unknown): WorkspaceListItem[] {
  if (!data) return [];
  const rows = Array.isArray(data) ? data : Array.isArray((data as { results?: unknown }).results) ? (data as { results: unknown[] }).results : [];
  return rows
    .filter((r): r is Record<string, unknown> => r != null && typeof r === "object")
    .map(mapWorkspaceListRow)
    .filter((w): w is WorkspaceListItem => w != null);
}

export function mapMyBooking(raw: Record<string, unknown>): MyBookingItem | null {
  const id = str(raw.id);
  if (!id) return null;
  return {
    id,
    workspace_name: str(raw.workspace_name),
    workspace_image: resolveStagingMediaUrl(raw.workspace_image as string | null) ?? null,
    booking_date: str(raw.booking_date),
    start_time: str(raw.start_time),
    end_time: str(raw.end_time),
    duration_hours: Number(raw.duration_hours ?? 0),
    total_price: Number(raw.total_price ?? 0),
    status: str(raw.status) || "pending",
    payment_completed: Boolean(raw.payment_completed),
    payment_status:
      typeof raw.payment_status === "string" ? raw.payment_status : null,
    qr_code: typeof raw.qr_code === "string" ? raw.qr_code : undefined,
    created_at: str(raw.created_at),
  };
}

export function unwrapMyBookings(data: unknown): MyBookingItem[] {
  if (!data || typeof data !== "object") return [];
  const row = data as { bookings?: unknown[] };
  const list = Array.isArray(row.bookings) ? row.bookings : [];
  return list
    .filter((r): r is Record<string, unknown> => r != null && typeof r === "object")
    .map(mapMyBooking)
    .filter((b): b is MyBookingItem => b != null);
}