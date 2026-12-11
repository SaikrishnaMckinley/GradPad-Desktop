"use client";

import { ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { useShellData } from "@/components/layout/ShellDataProvider";
import {
  isGenericCommunityLabel,
  resolveEventCommunityLabel,
} from "@/lib/events/event-community";
import { cn } from "@/lib/utils/cn";

type Props = {
  communityName: string;
  communityId?: string | null;
  className?: string;
};

export function EventCommunityBreadcrumb({
  communityName,
  communityId = null,
  className,
}: Props) {
  const { communityContext } = useShellData();

  const displayName = useMemo(
    () =>
      resolveEventCommunityLabel(
        communityId,
        communityName,
        communityContext.memberships,
      ),
    [communityId, communityName, communityContext.memberships],
  );

  const generic = isGenericCommunityLabel(displayName);

  if (generic) {
    return (
      <p
        className={cn(
          "text-xs font-bold uppercase tracking-wide text-muted-foreground md:text-sm",
          className,
        )}
      >
        Community
      </p>
    );
  }

  return (
    <p
      className={cn(
        "flex min-w-0 items-center gap-1.5 text-xs leading-tight md:gap-2 md:text-sm",
        className,
      )}
    >
      <span className="shrink-0 font-bold text-muted-foreground">Community</span>
      <ChevronRight
        className="h-3.5 w-3.5 shrink-0 text-muted-foreground/80 md:h-4 md:w-4"
        aria-hidden
      />
      <span className="min-w-0 truncate font-bold text-primary">{displayName}</span>
    </p>
  );
}