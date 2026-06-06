import * as React from "react";
import { cn } from "@/lib/utils";
import { FadeIn } from "@/components/motion";

export function EmptyState({
  illustration,
  title,
  description,
  action,
  className,
}: {
  illustration: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <FadeIn
      className={cn(
        "flex flex-col items-center justify-center px-6 py-12 text-center",
        className
      )}
    >
      <div className="w-44 max-w-[60%] text-primary">{illustration}</div>
      <h3 className="mt-6 text-base font-semibold">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </FadeIn>
  );
}
