"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AuthUser, getCurrentUser, getDashboardPath } from "@/lib/auth";
import { TurfListItem } from "@/lib/api";
import { deleteTurf, getMyTurfs } from "@/lib/turfs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export function OwnerTurfList() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [turfs, setTurfs] = useState<TurfListItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<TurfListItem | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function load() {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          router.replace("/login?next=/owner/turfs");
          return;
        }
        if (currentUser.role !== "OWNER" && currentUser.role !== "ADMIN") {
          router.replace(getDashboardPath(currentUser.role));
          return;
        }
        setUser(currentUser);
        const data = await getMyTurfs();
        setTurfs(data.turfs);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load your turfs");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [router]);

  async function onDelete(id: string) {
    const turf = turfs.find((item) => item.id === id);
    setDeleteTarget(turf ?? null);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget.id);
    setError("");
    try {
      await deleteTurf(deleteTarget.id);
      setTurfs((current) => current.filter((turf) => turf.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this turf");
    } finally {
      setDeletingId("");
    }
  }

  if (loading) {
    return (
      <DashboardShell user={{ id: "", name: "Turf owner", email: "", role: "OWNER" }}>
        <DashboardSkeleton />
      </DashboardShell>
    );
  }

  if (!user && !error) {
    return null;
  }

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(turfs.length / pageSize));
  const pagedTurfs = turfs.slice((page - 1) * pageSize, page * pageSize);

  return (
    <DashboardShell user={user!}>
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">My turfs</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Add a venue, update details, or hide a listing from players.
          </p>
        </div>
        <Link href="/owner/turfs/new">
          <Button>Add turf</Button>
        </Link>
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {turfs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="font-medium">You have not added a turf yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first listing so players can find your venue.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pagedTurfs.map((turf) => (
            <article
              key={turf.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-lg font-semibold">{turf.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {turf.location} · ৳{turf.pricePerHour} / hour
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {turf.isActive ? "Visible to players" : "Hidden from players"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/turfs/${turf.id}`}>
                  <Button variant="outline">View</Button>
                </Link>
                <Link href={`/owner/turfs/${turf.id}/edit`}>
                  <Button variant="outline">Edit</Button>
                </Link>
                <Button
                  variant="destructive"
                  disabled={deletingId === turf.id}
                  onClick={() => onDelete(turf.id)}
                >
                  {deletingId === turf.id ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name ?? "this turf"}?`}
        description="This action cannot be undone. Existing bookings may prevent deletion."
        confirmLabel="Delete turf"
        destructive
        loading={Boolean(deleteTarget && deletingId === deleteTarget.id)}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
    </DashboardShell>
  );
}
