"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Loader2, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { WorkspaceBookingCalendar } from "@/components/bookings/WorkspaceBookingCalendar";
import {
  calculateBookingPriceAction,
  createWorkspaceBookingAction,
  loadWorkspaceAvailabilityAction,
} from "@/lib/bookings/actions";
import { BookingCheckoutBlockedBanner } from "@/components/bookings/BookingCheckoutBlockedBanner";
import { startWorkspaceBookingCheckout } from "@/lib/bookings/checkout-client";
import { formatWorkspaceHours, toDateInputValue, workspaceTypeLabel } from "@/lib/bookings/format-workspace";
import type { CalculatePriceResult, WorkspaceDetail } from "@/types/bookings";
import { cn } from "@/lib/utils/cn";

const FALLBACK = "/images/event-thumb.jpg";
const QUOTE_DEBOUNCE_MS = 400;

type Props = {
  communitySlug: string;
  workspace: WorkspaceDetail;
  viewerName: string;
  viewerEmail: string;
};

export function WorkspaceReserveClient({
  communitySlug,
  workspace,
  viewerName,
  viewerEmail,
}: Props) {
  const router = useRouter();
  const minDate = useMemo(() => toDateInputValue(new Date()), []);
  const [date, setDate] = useState(() => toDateInputValue(new Date()));
  const [slots, setSlots] = useState<
    Array<{ start_time_24h: string; end_time_24h: string; available: boolean; start_time: string }>
  >([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [guests, setGuests] = useState(1);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [pricing, setPricing] = useState<CalculatePriceResult | null>(null);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const quoteGen = useRef(0);

  const durationHours = selected.length;
  const sortedSelected = useMemo(() => [...selected].sort(), [selected]);
  const start24 = sortedSelected[0];
  const end24 = slots.find((s) => s.start_time_24h === sortedSelected[sortedSelected.length - 1])
    ?.end_time_24h;

  const loadSlots = useCallback(async () => {
    setLoadingSlots(true);
    setSelected([]);
    setPricing(null);
    const result = await loadWorkspaceAvailabilityAction(communitySlug, workspace.id, date);
    setLoadingSlots(false);
    if ("error" in result) {
      toast.error(result.error);
      setSlots([]);
      return;
    }
    setSlots(
      result.availability.slots.map((s) => ({
        start_time_24h: s.start_time_24h,
        end_time_24h: s.end_time_24h,
        available: s.available,
        start_time: s.start_time,
      })),
    );
  }, [communitySlug, date, workspace.id]);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  const toggleSlot = (slot24: string) => {
    setSelected((prev) => {
      if (prev.includes(slot24)) return prev.filter((s) => s !== slot24);
      return [...prev, slot24].sort();
    });
  };

  useEffect(() => {
    if (selected.length === 0) {
      setPricing(null);
      setPricingLoading(false);
      return;
    }

    const generation = ++quoteGen.current;
    setPricingLoading(true);
    const timer = window.setTimeout(() => {
      void (async () => {
        const result = await calculateBookingPriceAction(communitySlug, {
          workspace_id: workspace.id,
          booking_date: date,
          selected_slots: sortedSelected,
          duration_hours: durationHours,
        });
        if (quoteGen.current !== generation) return;
        setPricingLoading(false);
        if ("error" in result) {
          setPricing(null);
          return;
        }
        setPricing(result.pricing);
      })();
    }, QUOTE_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [communitySlug, date, durationHours, selected.length, sortedSelected, workspace.id]);

  const displayDate = useMemo(() => {
    const [y, m, d] = date.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }, [date]);

  const totalDue = pricing
    ? (pricing.total_due ?? pricing.total_price)
    : selected.length > 0
      ? null
      : null;

  const quoteReady = selected.length > 0;

  const submitBooking = async () => {
    if (!quoteReady || !start24 || !end24) {
      toast.error("Select at least one time slot.");
      return;
    }

    let activePricing = pricing;
    if (!activePricing) {
      setPricingLoading(true);
      const quote = await calculateBookingPriceAction(communitySlug, {
        workspace_id: workspace.id,
        booking_date: date,
        selected_slots: sortedSelected,
        duration_hours: durationHours,
      });
      setPricingLoading(false);
      if ("error" in quote) {
        toast.error(quote.error);
        return;
      }
      activePricing = quote.pricing;
      setPricing(activePricing);
    }

    setSubmitting(true);
    const created = await createWorkspaceBookingAction(communitySlug, {
      workspace: workspace.id,
      booking_date: date,
      start_time: start24,
      end_time: end24,
      selected_slots: sortedSelected,
      duration_hours: durationHours,
      number_of_guests: guests,
      full_name: viewerName,
      email: viewerEmail,
      intended_use: "Community workspace reservation",
    });
    if ("error" in created) {
      setSubmitting(false);
      toast.error(created.error);
      return;
    }

    const due = activePricing.total_due ?? activePricing.total_price ?? 0;
    if (due <= 0) {
      toast.success("Booking request submitted.");
      router.push(`/communities/${communitySlug}/bookings`);
      router.refresh();
      return;
    }

    const checkout = await startWorkspaceBookingCheckout(communitySlug, created.bookingId);
    setSubmitting(false);
    if ("error" in checkout) {
      toast.error("Booking saved. Pay from Your bookings after staging deploys (see banner).");
      router.push(`/communities/${communitySlug}/bookings`);
      return;
    }
    window.location.href = checkout.checkout_url;
  };

  return (
    <div className="space-y-6 pb-8">
      <BookingCheckoutBlockedBanner />
      <Link
        href={`/communities/${communitySlug}/reservations`}
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 px-0")}
      >
        <ChevronLeft className="h-4 w-4" />
        All spaces
      </Link>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card className="overflow-hidden border-border/80 shadow-sm">
            <div className="relative aspect-[2/1] max-h-72 bg-page-secondary md:aspect-[21/9]">
              <Image
                src={workspace.image || FALLBACK}
                alt=""
                fill
                className="object-cover"
                unoptimized={Boolean(workspace.image?.startsWith("http"))}
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white md:p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/90">
                  {workspaceTypeLabel(workspace.room_type)}
                </p>
                <h1 className="text-2xl font-bold md:text-3xl">{workspace.name}</h1>
              </div>
            </div>
            <div className="space-y-2 p-4 md:p-6">
              <p className="text-sm text-muted-foreground">{workspace.description}</p>
              <p className="text-sm text-muted-foreground">{formatWorkspaceHours(workspace)}</p>
              {workspace.user_membership?.has_membership ? (
                <p className="inline-flex items-center gap-2 rounded-full bg-primary-light px-3 py-1.5 text-xs font-medium text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Member discount: {workspace.user_membership.discount_percentage}% off hourly rate
                </p>
              ) : null}
            </div>
          </Card>

          <Card className="space-y-5 border-border/80 p-4 shadow-sm md:p-6">
            <SectionHeader title="Reserve workspace" subtitle="Pick a date, then tap the hours you need." />
            <div className="grid gap-6 md:grid-cols-[minmax(260px,300px)_1fr]">
              <WorkspaceBookingCalendar value={date} minDate={minDate} onChange={setDate} />
              <div className="space-y-4">
                <p className="text-sm font-medium text-foreground">{displayDate}</p>
                <SectionHeader title="Available slots" subtitle="Select one or more consecutive hours." small />
                {loadingSlots ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading availability…
                  </div>
                ) : slots.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    No open slots for this date. Try another day on the calendar.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {slots.map((slot) => {
                      const active = selected.includes(slot.start_time_24h);
                      const disabled = !slot.available;
                      return (
                        <button
                          key={slot.start_time_24h}
                          type="button"
                          disabled={disabled}
                          onClick={() => toggleSlot(slot.start_time_24h)}
                          className={cn(
                            "rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                            disabled &&
                              "cursor-not-allowed border-transparent bg-page-secondary text-[#c5cad3] shadow-none",
                            !disabled &&
                              !active &&
                              "border-border bg-card text-foreground shadow-sm hover:border-primary-border hover:bg-primary-light/50",
                            active &&
                              "border-primary-border bg-primary-light font-semibold text-primary shadow-sm ring-1 ring-primary/20",
                          )}
                        >
                          {slot.start_time}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div>
                  <label htmlFor="guests" className="mb-1.5 block text-sm font-medium">
                    Guests
                  </label>
                  <Input
                    id="guests"
                    type="number"
                    min={1}
                    max={workspace.capacity || 99}
                    value={guests}
                    onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                    className="max-w-[120px]"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card className="h-fit space-y-4 border-border/80 p-5 shadow-md xl:sticky xl:top-4">
          <h2 className="text-lg font-semibold">Booking summary</h2>
          <div className="rounded-xl bg-page-secondary/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Date & time</p>
            <p className="mt-1 text-sm font-medium">
              {quoteReady
                ? `${displayDate.split(",").slice(1).join(",").trim() || displayDate} · ${sortedSelected[0]}–${end24 ?? "—"}`
                : "Select slots to see your total"}
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Rate ${Number(workspace.pricing_per_hour).toFixed(2)}/hr
              {quoteReady ? ` · ${selected.length} hr` : ""}
            </p>
          </div>

          {quoteReady ? (
            <div className="space-y-2 text-sm">
              {pricingLoading && !pricing ? (
                <div className="space-y-2">
                  <div className="h-4 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                </div>
              ) : pricing ? (
                <p className="flex items-baseline justify-between gap-2 border-t border-border pt-3">
                  <span className="text-muted-foreground">Total due</span>
                  <span className="text-2xl font-bold tracking-tight">
                    ${(pricing.total_due ?? pricing.total_price).toFixed(2)}
                    {pricingLoading ? (
                      <Loader2 className="ml-2 inline h-4 w-4 animate-spin text-muted-foreground" />
                    ) : null}
                  </span>
                </p>
              ) : null}
              {pricing ? (
                <div className="space-y-1 rounded-xl border border-border/60 bg-card p-3 text-xs">
                  <SummaryRow label="Subtotal" value={`$${pricing.base_price.toFixed(2)}`} />
                  {pricing.discount_amount > 0 ? (
                    <SummaryRow
                      label={`Member discount (${pricing.discount_percentage}%)`}
                      value={`−$${pricing.discount_amount.toFixed(2)}`}
                    />
                  ) : null}
                  {pricing.processing_fee != null && pricing.processing_fee > 0 ? (
                    <SummaryRow label="Processing fee" value={`$${pricing.processing_fee.toFixed(2)}`} />
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-3xl font-bold text-muted-foreground/30">${workspace.pricing_per_hour}</p>
          )}

          <Button
            type="button"
            className="h-11 w-full text-base shadow-sm"
            disabled={!quoteReady || submitting || (pricingLoading && !pricing)}
            onClick={() => void submitBooking()}
          >
            {submitting ? "Processing…" : totalDue != null ? "Confirm & continue" : "Confirm & continue"}
          </Button>
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            Secure checkout via Stripe. Total updates automatically as you select slots.
          </p>
        </Card>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  small,
}: {
  title: string;
  subtitle: string;
  small?: boolean;
}) {
  return (
    <div>
      <h2 className={cn("font-semibold", small ? "text-base" : "text-lg")}>{title}</h2>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className={cn("flex justify-between gap-2", bold && "font-semibold text-foreground")}>
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}