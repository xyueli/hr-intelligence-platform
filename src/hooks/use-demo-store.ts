"use client";

import * as React from "react";
import { operationsService } from "@/services";

/**
 * Subscribes a React client component to shared demo service mutations
 * and triggers a re-render whenever any workspace mutates shared state.
 */
export function useDemoRevision(): number {
  const [revision, setRevision] = React.useState(0);

  React.useEffect(() => {
    return operationsService.subscribe(() => {
      setRevision((prev) => prev + 1);
    });
  }, []);

  return revision;
}
