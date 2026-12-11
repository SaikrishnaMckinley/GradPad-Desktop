import Link from "next/link";
import type { ReactNode } from "react";
import { PaymentSuccessAnimation } from "@/components/payments/PaymentSuccessAnimation";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

type Action = {
  href: string;
  label: string;
  variant?: "primary" | "outline" | "ghost";
};

type Props = {
  title: string;
  description: ReactNode;
  actions?: Action[];
  tone?: "success" | "neutral";
  children?: ReactNode;
};

export function PaymentResultCard({
  title,
  description,
  actions = [],
  tone = "success",
  children,
}: Props) {
  return (
    <Card className="mx-auto w-full max-w-md rounded-[22px] border-border/80 px-6 py-10 text-center shadow-card md:px-10">
      <PaymentSuccessAnimation tone={tone} />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
      {children}
      {actions.length > 0 ? (
        <div className="mt-8 flex flex-col gap-2">
          {actions.map((action) => (
            <Link
              key={action.href + action.label}
              href={action.href}
              className={cn(
                buttonVariants({
                  variant:
                    action.variant === "outline"
                      ? "outline"
                      : action.variant === "ghost"
                        ? "ghost"
                        : "primary",
                }),
                "w-full",
              )}
            >
              {action.label}
            </Link>
          ))}
        </div>
      ) : null}
    </Card>
  );
}