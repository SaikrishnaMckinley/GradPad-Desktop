export type WorkspaceDaySchedule = {
  is_open: boolean;
  opening_time: string;
  closing_time: string;
};

export type WorkspaceListItem = {
  id: string;
  name: string;
  room_type: string;
  description: string;
  image: string | null;
  capacity: number;
  pricing_per_hour: string;
  available_days?: Record<string, WorkspaceDaySchedule>;
};

export type WorkspaceAvailabilitySlot = {
  start_time: string;
  end_time: string;
  start_time_24h: string;
  end_time_24h: string;
  available: boolean;
};

export type WorkspaceDetail = WorkspaceListItem & {
  closed_dates?: Array<{ date: string; label?: string; reason?: string }>;
  available_slots?: WorkspaceAvailabilitySlot[];
  slot_duration_minutes?: number;
  user_membership?: {
    has_membership: boolean;
    discount_percentage: number;
    tier?: {
      id: string;
      name: string;
      workspace_discount_percentage: number;
    } | null;
  } | null;
};

export type WorkspaceAvailability = {
  workspace_id: string;
  workspace_name: string;
  workspace_image: string | null;
  date: string;
  pricing_per_hour: string;
  capacity: number;
  slots: WorkspaceAvailabilitySlot[];
};

export type CalculatePriceResult = {
  workspace_id: string;
  workspace_name: string;
  booking_date: string;
  selected_slots: string[];
  start_time: string;
  end_time: string;
  pricing_per_hour: number;
  duration_hours: number;
  base_price: number;
  discount_percentage: number;
  discount_amount: number;
  total_price: number;
  processing_fee?: number;
  total_due?: number;
  currency: string;
};

export type BookingRequest = {
  id: string;
  workspace_name: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: string;
  total_price: number;
  duration_hours: number;
  payment_completed?: boolean;
};

export type MyBookingItem = {
  id: string;
  workspace_name: string;
  workspace_image: string | null;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  total_price: number;
  status: string;
  payment_completed: boolean;
  payment_status: string | null;
  qr_code?: string;
  created_at: string;
};