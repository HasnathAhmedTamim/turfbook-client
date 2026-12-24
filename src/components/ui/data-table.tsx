import type { CSSProperties, ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Columns can be hidden on small screens with `hide`. `minWidth` only applies on wide
 * screens (xl) where every column is visible, so phones and tablets never scroll sideways.
 * The wrapper still scrolls as a safety net.
 */
export type Hide = "md" | "xl";

const hideClass: Record<Hide, string> = {
  md: "hidden md:table-cell",
  xl: "hidden xl:table-cell",
};

export function Table({
  children,
  minWidth = 640,
}: {
  children: ReactNode;
  minWidth?: number;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card/60">
      <table
        className="w-full text-left text-sm xl:min-w-[var(--table-min)]"
        style={{ "--table-min": `${minWidth}px` } as CSSProperties}
      >
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-border bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
      <tr>{children}</tr>
    </thead>
  );
}

export function Th({
  children,
  align = "left",
  hide,
}: {
  children?: ReactNode;
  align?: "left" | "right";
  hide?: Hide;
}) {
  return (
    <th
      scope="col"
      className={`px-2 py-3 font-medium sm:px-4 ${align === "right" ? "text-right" : ""} ${hide ? hideClass[hide] : ""}`}
    >
      {children}
    </th>
  );
}

export function Tr({ children }: { children: ReactNode }) {
  return (
    <tr className="border-b border-border/70 transition-colors last:border-0 hover:bg-secondary/40">
      {children}
    </tr>
  );
}

export function Td({
  children,
  align = "left",
  className = "",
  hide,
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
  hide?: Hide;
}) {
  return (
    <td
      className={`px-2 py-3 align-middle sm:px-4 ${align === "right" ? "text-right" : ""} ${hide ? hideClass[hide] : ""} ${className}`}
    >
      {children}
    </td>
  );
}

/** Right-aligned row of icon actions. */
export function Actions({ children }: { children: ReactNode }) {
  return <div className="ml-auto flex w-[70px] flex-wrap items-center justify-end gap-1.5 sm:w-auto sm:flex-nowrap">
      {children}
    </div>;
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2 rounded-2xl border border-border bg-card/60 p-4" aria-label="Loading">
      <Skeleton className="h-8 w-full" />
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}
