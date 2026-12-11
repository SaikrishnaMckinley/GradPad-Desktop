"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, CreditCard, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  listManageBookingsAction,
  reviewWorkspaceBookingAction,
} from "@/lib/bookings/admin-actions";
import type { AdminManageBooking } from "@/types/bookings-admin";
import { cn } from "@/lib/utils/cn";

type Props = {
  slug: string;
};

const FILTERS = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "all", label: "All" },
] as const;

export function CommunityAdminBookingRequestsTab({ slug }: Props) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("pending");
  const [rows, setRows] = useState<AdminManageBooking[]>([]);
  const [summary, setSummary] = useState({ pending: 0, approved: 0, rejected: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await listManageBookingsAction(
      slug,
      filter === "all" ? undefined : { status: filter },
    );
    setLoading(false);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    setRows(result.bookings);
    setSummary(result.status_summary);
  }, [filter, slug]);

  useEffect(() => {
    void load();
  }, [load]);

  async function decide(bookingId: string, action: "approve" | "reject") {
    setBusyId(bookingId);
    const result = await reviewWorkspaceBookingAction(slug, bookingId, action);
    setBusyId(null);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    toast.success(result.success);
    void load();
  }

  return (
    <section className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-br from-primary/[0.07] via-card to-success-bg/30 p-5 md:p-6">
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Reservations</p>
          <h2 className="mt-1 text-lg font-semibold md:text-xl">Workspace booking requests</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review paid reservations and approve or reject before guests receive a QR check-in.
          </p>
        </div>
        <CalendarClock className="pointer-events-none absolute -right-2 -top-2 h-24 w-24 text-primary/10" />
      </div>

      <div className="flex flex-wrap gap-1 rounded-xl border border-border bg-page-secondary/40 p-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition md:text-sm",
              filter === f.id
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
            {f.id === "pending" && summary.pending > 0 ? (
              <span className="ml-1.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-white">
                {summary.pending}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {loading ? (
        <Card className="animate-pulse border-border/80 p-8">Loading bookings…</Card>
      ) : rows.length === 0 ? (
        <Card className="border-dashed border-border/80 p-8 text-center text-sm text-muted-foreground">
          No {filter === "all" ? "" : `${filter} `}bookings to show.
        </Card>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => {
            const isPending = row.status === "pending";
            const busy = busyId === row.id;
            return (
              <li key={row.id}>
                <Card className="overflow-hidden border-border/80 shadow-sm">
                  <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:p-5">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-semibold">{row.workspace_name}</p>
                        <StatusPill status={row.status} />
                        {row.payment_completed ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            <CreditCard className="h-3 w-3" />
                            Paid
                          </span>
                        ) : row.total_price > 0 ? (
                          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            Unpaid
                          </span>
                        ) : null}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {row.booking_date} · {row.start_time} – {row.end_time} · {row.duration_hours}{" "}
                        hr
                      </p>
                      <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="h-3.5 w-3.5 shrink-0 text-primary" />
                        {row.full_name}
                        <span className="text-muted-foreground/60">·</span>
                        <span className="truncate">{row.email}</span>
                        <span className="text-muted-foreground/60">·</span>
                        {row.number_of_guests} guests
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                      <p className="text-xl font-bold tabular-nums">${row.total_price.toFixed(2)}</p>
                      {isPending ? (
                        <div className="flex gap-2">
                          <Button size="sm" disabled={busy} onClick={() => void decide(row.id, "approve")}>
                            {busy ? "…" : "Approve"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => void decide(row.id, "reject")}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "approved"
      ? "bg-emerald-500/10 text-emerald-700"
      : status === "rejected"
        ? "bg-red-500/10 text-red-700"
        : status === "pending"
          ? "bg-amber-500/10 text-amber-800"
          : "bg-page-secondary text-muted-foreground";
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize", tone)}>
      {status.replace(/_/g, " ")}
    </span>
  );
}