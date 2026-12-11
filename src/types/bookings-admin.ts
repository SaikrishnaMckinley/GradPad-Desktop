export type AdminBookingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "completed"
  | "cancelled";

import type { DaySchedule, WeekdayKey } from "@/lib/bookings/default-schedule";

export type AdminManageWorkspace = {
  id: string;
  name: string;
  room_type: string;
  description: string;
  image: string | null;
  capacity: number;
  is_active: boolean;
  pricing_per_hour: string;
  slot_duration_minutes: number;
  available_days: Partial<Record<WeekdayKey, DaySchedule>>;
};

export type AdminManageBooking = {
  id: string;
  workspace_name: string;
  workspace_type: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  total_price: number;
  full_name: string;
  email: string;
  number_of_guests: number;
  status: AdminBookingStatus;
  payment_completed: boolean;
  payment_status: string | null;
  created_at: string;
};

export type AdminBookingListResult = {
  bookings: AdminManageBooking[];
  status_summary: {
    pending: number;
    approved: number;
    rejected: number;
    completed: number;
  };
};