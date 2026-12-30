"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const emptySubscribe = () => () => {};

export function useIsClientMounted(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export interface ChartFrameProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  heightClassName?: string;
  children: React.ReactNode;
}

/**
 * Reusable chart card container that safely defers Recharts rendering until client mount.
 */
export function ChartFrame({
  title,
  description,
  action,
  heightClassName = "h-72",
  children,
}: ChartFrameProps) {
  const isMounted = useIsClientMounted();

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription className="mt-1">{description}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent>
        <div className={`w-full min-w-0 ${heightClassName}`}>
          {isMounted ? children : <Skeleton className="h-full w-full rounded-md" />}
        </div>
      </CardContent>
    </Card>
  );
}
