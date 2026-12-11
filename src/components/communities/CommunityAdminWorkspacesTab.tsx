"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Building2, DollarSign, Users } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createManageWorkspaceAction,
  listManageWorkspacesAction,
  setWorkspaceActiveAction,
} from "@/lib/bookings/admin-actions";
import type { AdminManageWorkspace } from "@/types/bookings-admin";
import { cn } from "@/lib/utils/cn";

const ROOM_TYPES = [
  { value: "conference_room", label: "Conference room" },
  { value: "coworking", label: "Coworking" },
  { value: "rooftop", label: "Rooftop" },
  { value: "breakout_room", label: "Breakout room" },
  { value: "other", label: "Other" },
];

type Props = {
  slug: string;
};

export function CommunityAdminWorkspacesTab({ slug }: Props) {
  const [workspaces, setWorkspaces] = useState<AdminManageWorkspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggleBusy, setToggleBusy] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    capacity: "10",
    pricing_per_hour: "25",
    room_type: "other",
  });

  const load = useCallback(async () => {
    setLoading(true);
    const result = await listManageWorkspacesAction(slug);
    setLoading(false);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    setWorkspaces(result.workspaces);
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  async function submitCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const result = await createManageWorkspaceAction(slug, {
      name: form.name,
      description: form.description,
      capacity: Number(form.capacity) || 1,
      pricing_per_hour: Number(form.pricing_per_hour) || 0,
      room_type: form.room_type,
    });
    setSaving(false);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    toast.success(result.success);
    setForm({
      name: "",
      description: "",
      capacity: "10",
      pricing_per_hour: "25",
      room_type: "other",
    });
    setShowForm(false);
    void load();
  }

  async function toggleActive(workspace: AdminManageWorkspace) {
    setToggleBusy(workspace.id);
    const result = await setWorkspaceActiveAction(slug, workspace.id, !workspace.is_active);
    setToggleBusy(null);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    toast.success(result.success);
    void load();
  }

  return (
    <section className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-br from-primary/[0.07] via-card to-primary-light/40 p-5 md:p-6">
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Spaces</p>
            <h2 className="mt-1 text-lg font-semibold md:text-xl">Workspace catalog</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Create bookable spaces, set hourly rates, and control visibility for members.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/communities/${slug}/reservations`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "border-primary/30")}
            >
              Preview member view
            </Link>
            <Button type="button" size="sm" onClick={() => setShowForm((v) => !v)}>
              {showForm ? "Close form" : "Add workspace"}
            </Button>
          </div>
        </div>
        <Building2 className="pointer-events-none absolute -right-2 -top-2 h-24 w-24 text-primary/10" />
      </div>

      {showForm ? (
        <Card className="border-border/80 p-5 shadow-sm md:p-6">
          <form onSubmit={(e) => void submitCreate(e)} className="grid gap-4 md:grid-cols-2">
            <Field label="Name" className="md:col-span-2">
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Rooftop lounge"
                required
              />
            </Field>
            <Field label="Description" className="md:col-span-2">
              <textarea
                className="min-h-[88px] w-full rounded-xl border border-input-border bg-card px-3 py-2 text-sm"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="What members should know about this space…"
              />
            </Field>
            <Field label="Room type">
              <select
                className="h-10 w-full rounded-xl border border-input-border bg-card px-3 text-sm"
                value={form.room_type}
                onChange={(e) => setForm((f) => ({ ...f, room_type: e.target.value }))}
              >
                {ROOM_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Capacity">
              <Input
                type="number"
                min={1}
                value={form.capacity}
                onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
              />
            </Field>
            <Field label="Hourly rate (USD)">
              <Input
                type="number"
                min={0}
                step="0.01"
                value={form.pricing_per_hour}
                onChange={(e) => setForm((f) => ({ ...f, pricing_per_hour: e.target.value }))}
              />
            </Field>
            <div className="md:col-span-2">
              <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                {saving ? "Creating…" : "Create workspace"}
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">
                Default hours: Mon–Fri 9:00–17:00. Fine-tune schedules in gradpad-web manage if needed.
              </p>
            </div>
          </form>
        </Card>
      ) : null}

      {loading ? (
        <Card className="animate-pulse border-border/80 p-8">Loading workspaces…</Card>
      ) : workspaces.length === 0 ? (
        <Card className="border-dashed border-border/80 p-10 text-center">
          <p className="text-sm text-muted-foreground">No workspaces yet. Add your first bookable space.</p>
          <Button type="button" className="mt-4" size="sm" onClick={() => setShowForm(true)}>
            Add workspace
          </Button>
        </Card>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {workspaces.map((ws) => (
            <li key={ws.id}>
              <Card
                className={cn(
                  "h-full border-border/80 p-4 shadow-sm transition md:p-5",
                  !ws.is_active && "opacity-70",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{ws.name}</p>
                    <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                      {ws.room_type.replace(/_/g, " ")}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      ws.is_active
                        ? "bg-emerald-500/10 text-emerald-700"
                        : "bg-page-secondary text-muted-foreground",
                    )}
                  >
                    {ws.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                {ws.description ? (
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{ws.description}</p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <DollarSign className="h-3.5 w-3.5 text-primary" />$
                    {Number(ws.pricing_per_hour).toFixed(2)}/hr
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    {ws.capacity} guests
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full"
                  disabled={toggleBusy === ws.id}
                  onClick={() => void toggleActive(ws)}
                >
                  {toggleBusy === ws.id
                    ? "Updating…"
                    : ws.is_active
                      ? "Deactivate"
                      : "Reactivate"}
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}