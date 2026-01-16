"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface AnimeCardSkeletonProps {
  count?: number;
  variant?: "default" | "horizontal";
  className?: string;
}

export function AnimeCardSkeleton({
  count = 6,
  variant = "default",
  className,
}: AnimeCardSkeletonProps) {
  if (variant === "horizontal") {
    return (
      <>
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className={cn("flex gap-4 rounded-lg bg-card p-3", className)}
          >
            <Skeleton className="w-24 h-36 shrink-0 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </>
    );
  }

  return (
    <div className="grid grid-rows-2 grid-flow-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn("rounded-lg overflow-hidden", className)}>
          <Skeleton className="aspect-2/3 w-full" />
          <div className="p-2 space-y-1.5">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-2.5 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[450px] md:h-[550px] rounded-xl overflow-hidden bg-muted">
      <Skeleton className="absolute inset-0" />
      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-20 w-full max-w-2xl" />
        <div className="flex gap-3">
          <Skeleton className="h-12 w-32" />
          <Skeleton className="h-12 w-12" />
          <Skeleton className="h-12 w-12" />
        </div>
      </div>
    </div>
  );
}
