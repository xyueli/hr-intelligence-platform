"use client";

import * as React from "react";
import { operationsService } from "@/services";

const getServerRevision = () => 0;

/**
 * Subscribes a React client component to shared demo service mutations
 * using useSyncExternalStore so cached Next.js route segments stay fresh on re-activation.
 */
export function useDemoRevision(): number {
  return React.useSyncExternalStore(
    operationsService.subscribe,
    operationsService.getRevision,
    getServerRevision
  );
}
