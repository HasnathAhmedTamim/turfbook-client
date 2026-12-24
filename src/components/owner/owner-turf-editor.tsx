"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useDashboardUser } from "@/components/layout/role-layout";
import { TurfForm } from "@/components/owner/turf-form";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorNote, PageHeader } from "@/components/ui/page-kit";
import { parseError } from "@/lib/auth";
import { TurfListItem } from "@/lib/api";

export function OwnerTurfEditor({
  turfId,
  basePath,
}: {
  turfId?: string;
  basePath: "/owner/turfs" | "/admin/turfs";
}) {
  const user = useDashboardUser();
  const [turf, setTurf] = useState<TurfListItem | undefined>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(turfId));

  useEffect(() => {
    if (!turfId) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`/api/turfs/${turfId}`, {
          credentials: "include",
          cache: "no-store",
        });
        if (response.status === 404) throw new Error("Turf not found");
        if (!response.ok) throw new Error(await parseError(response));
        const data = (await response.json()) as { turf: TurfListItem };
        if (user.role !== "ADMIN" && data.turf.ownerId !== user.id) {
          throw new Error("You can only edit your own turf");
        }
        if (!cancelled) setTurf(data.turf);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load this page");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [turfId, user.id, user.role]);

  const back = (
    <Link
      href={basePath}
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-4" /> Back to turfs
    </Link>
  );

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl space-y-4">
        {back}
        <ErrorNote message={error} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      {back}
      <PageHeader
        title={turf ? "Edit turf" : "Add a turf"}
        description="Players will see these details on the listing and turf page."
      />
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <TurfForm turf={turf} basePath={basePath} />
      </div>
    </div>
  );
}
