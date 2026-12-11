import Link from "next/link";
import { PageContainer } from "@/components/layout/PageContainer";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

export const metadata = {
  title: "Checkout cancelled",
};

export default function CheckoutCancelPage() {
  return (
    <PageContainer className="flex min-h-[70vh] items-center justify-center">
      <Card className="w-full max-w-md rounded-[22px] px-6 py-10 text-center shadow-card">
        <h1 className="text-2xl font-semibold">Checkout cancelled</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          No charge was made. You can try again whenever you&apos;re ready.
        </p>
        <Link href="/communities" className={cn(buttonVariants(), "mt-8 block w-full")}>
          Back to communities
        </Link>
      </Card>
    </PageContainer>
  );
}