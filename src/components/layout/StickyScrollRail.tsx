import { cn } from "@/lib/utils/cn";

type Props = {
  children: React.ReactNode;
  className?: string;
};

/** Pins the right rail to the top of the scroll region (aligned with main column). */
export function StickyScrollRail({ children, className }: Props) {
  return (
    <div className={cn("xl:sticky xl:top-0", className)}>
      {children}
    </div>
  );
}
