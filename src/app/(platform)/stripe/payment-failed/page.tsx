import Link from "next/link";
import { XCircle } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

export const metadata = {
  title: "Payment setup interrupted",
};

export default function StripePayoutFailedPage() {
  return (
    <PageContainer className="flex min-h-[70vh] items-center justify-center">
      <Card className="w-full max-w-md rounded-[22px] px-6 py-10 text-center shadow-card md:px-10">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <XCircle className="h-12 w-12" strokeWidth={2} />
        </div>
        <h1 className="mt-6 text-2xl font-semibold">Could not finish setup</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Stripe onboarding was interrupted. Try again from your community admin or event payout
          settings.
        </p>
        <Link href="/communities" className={cn(buttonVariants(), "mt-8 block w-full")}>
          Back to communities
        </Link>
      </Card>
    </PageContainer>
  );
}