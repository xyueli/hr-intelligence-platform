"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, ArrowUpDownIcon, SearchIcon } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  align?: "left" | "right";
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowKey: (row: T) => string;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  toolbarExtra?: React.ReactNode;
  className?: string;
}

type SortState = {
  columnId: string;
  direction: "asc" | "desc";
} | null;

/**
 * Reusable HIDS DataTable wrapper with optional search, column sorting, and loading/empty/error states.
 */
function DataTable<T>({
  columns,
  data,
  getRowKey,
  searchable = false,
  searchPlaceholder = "Search records...",
  searchFilter,
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = "No matching records",
  emptyDescription = "Try adjusting your search or filter criteria.",
  emptyAction,
  toolbarExtra,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<SortState>(null);

  const filteredRows = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed || !searchFilter) return data;
    return data.filter((row) => searchFilter(row, trimmed));
  }, [data, query, searchFilter]);

  const sortedRows = React.useMemo(() => {
    if (!sort) return filteredRows;
    const col = columns.find((item) => item.id === sort.columnId);
    if (!col?.sortValue) return filteredRows;
    const getVal = col.sortValue;
    return [...filteredRows].sort((a, b) => {
      const valA = getVal(a);
      const valB = getVal(b);
      if (valA === valB) return 0;
      const cmp = valA < valB ? -1 : 1;
      return sort.direction === "asc" ? cmp : -cmp;
    });
  }, [columns, filteredRows, sort]);

  const toggleSort = (columnId: string) => {
    setSort((prev) => {
      if (!prev || prev.columnId !== columnId) {
        return { columnId, direction: "asc" };
      }
      if (prev.direction === "asc") {
        return { columnId, direction: "desc" };
      }
      return null;
    });
  };

  return (
    <div
      data-slot="data-table"
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-xs",
        className
      )}
    >
      {(searchable || toolbarExtra) && (
        <div className="flex flex-col gap-3 border-b border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          {searchable ? (
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="pl-9"
              />
            </div>
          ) : (
            <div />
          )}
          {toolbarExtra && <div className="flex flex-wrap items-center gap-2">{toolbarExtra}</div>}
        </div>
      )}

      {error ? (
        <div className="p-5">
          <ErrorState description={error} onRetry={onRetry} />
        </div>
      ) : isLoading ? (
        <div className="flex flex-col gap-3 p-5" aria-busy="true" aria-label="Loading table data">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      ) : sortedRows.length === 0 ? (
        <div className="p-5">
          <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-surface-muted">
              {columns.map((column) => {
                const isSorted = sort?.columnId === column.id;
                const alignRight = column.align === "right";

                return (
                  <TableHead
                    key={column.id}
                    className={cn(alignRight && "text-right", column.className)}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.id)}
                        className={cn(
                          "inline-flex items-center gap-1.5 font-semibold text-text-secondary transition-colors hover:text-text-primary focus-visible:text-primary focus-visible:outline-none cursor-pointer",
                          alignRight && "flex-row-reverse"
                        )}
                      >
                        <span>{column.header}</span>
                        {isSorted ? (
                          sort.direction === "asc" ? (
                            <ArrowUpIcon className="size-3.5 text-primary" aria-hidden="true" />
                          ) : (
                            <ArrowDownIcon className="size-3.5 text-primary" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDownIcon
                            className="size-3.5 text-text-muted"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedRows.map((row) => (
              <TableRow key={getRowKey(row)}>
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    className={cn(column.align === "right" && "text-right", column.className)}
                  >
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export { DataTable };
