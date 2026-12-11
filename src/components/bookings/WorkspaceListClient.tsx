"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatWorkspaceHours, workspaceTypeLabel } from "@/lib/bookings/format-workspace";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { WorkspaceListItem } from "@/types/bookings";

const FALLBACK = "/images/event-thumb.jpg";

type Props = {
  communitySlug: string;
  communityName: string;
  workspaces: WorkspaceListItem[];
};

export function WorkspaceListClient({ communitySlug, communityName, workspaces }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Reservations</p>
        <h1 className="mt-1 text-2xl font-bold md:text-3xl">Book a space</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Reserve a workspace at {communityName}. Pick a room, choose your time, and check out securely.
        </p>
      </div>

      {workspaces.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No workspaces are available for booking yet.
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {workspaces.map((space) => (
            <li key={space.id}>
              <Card className="overflow-hidden">
                <div className="relative aspect-[16/10] bg-page-secondary">
                  <Image
                    src={space.image || FALLBACK}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized={Boolean(space.image?.startsWith("http"))}
                  />
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <p className="text-xs font-medium text-primary">
                      {workspaceTypeLabel(space.room_type)}
                    </p>
                    <h2 className="text-lg font-semibold">{space.name}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {space.description || "Flexible space for meetings and events."}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" aria-hidden />
                      Up to {space.capacity} guests
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden />
                      {formatWorkspaceHours(space)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <p className="text-sm font-semibold">${space.pricing_per_hour}/hr</p>
                    <Link
                      href={`/communities/${communitySlug}/reservations/${space.id}`}
                      className={cn(buttonVariants({ size: "sm" }))}
                    >
                      Reserve
                    </Link>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Link
        href={`/communities/${communitySlug}/bookings`}
        className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}
      >
        Your bookings
      </Link>
    </div>
  );
}