import { PageContainer } from "@/components/layout/PageContainer";

/** Mirrors bookings header so navigation from payment-success feels continuous. */
export function MyBookingsSkeleton() {
  return (
    <PageContainer>
      <div className="space-y-8 pb-10">
        <div className="h-36 animate-pulse rounded-2xl border border-border/60 bg-page-secondary" />
        <ul className="space-y-3">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-28 animate-pulse rounded-xl border border-border/60 bg-card" />
          ))}
        </ul>
      </div>
    </PageContainer>
  );
}