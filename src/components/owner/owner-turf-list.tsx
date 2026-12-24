"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Eye, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Actions, Table, TableSkeleton, Td, Th, THead, Tr } from "@/components/ui/data-table";
import { IconButton, IconLink } from "@/components/ui/icon-button";
import { EmptyState, ErrorNote, PageHeader } from "@/components/ui/page-kit";
import { Pagination } from "@/components/ui/pagination";
import { ActiveBadge } from "@/components/ui/status-badge";
import { TurfListItem } from "@/lib/api";
import { formatHour } from "@/lib/bookings";
import { deleteTurf, getMyTurfs } from "@/lib/turfs";

const PAGE_SIZE = 8;

/** Owners manage their own turfs; admins see and manage all of them (scope="admin"). */
export function OwnerTurfList({ scope = "owner" }: { scope?: "owner" | "admin" }) {
  const base = scope === "admin" ? "/admin/turfs" : "/owner/turfs";
  const [turfs, setTurfs] = useState<TurfListItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<TurfListItem | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    getMyTurfs()
      .then((data) => setTurfs(data.turfs))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load turfs"))
      .finally(() => setLoading(false));
  }, []);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget.id);
    setError("");
    try {
      await deleteTurf(deleteTarget.id);
      setTurfs((current) => current.filter((turf) => turf.id !== deleteTarget.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this turf");
    } finally {
      setDeletingId("");
      setDeleteTarget(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(turfs.length / PAGE_SIZE));
  const paged = turfs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <PageHeader
        title={scope === "admin" ? "All turfs" : "My turfs"}
        description={
          scope === "admin"
            ? "Every venue on the platform. Edit or remove listings that break the rules."
            : "Add a venue, update its details, or hide a listing from players."
        }
        actions={
          <Link href={`${base}/new`}>
            <Button>
              <Plus /> Add turf
            </Button>
          </Link>
        }
      />
      <ErrorNote message={error} />

      {loading ? (
        <TableSkeleton />
      ) : turfs.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No turfs yet"
          description="Create your first listing so players can find and book your venue."
          action={
            <Link href={`${base}/new`}>
              <Button>Add a turf</Button>
            </Link>
          }
        />
      ) : (
        <>
          <Table minWidth={900}>
            <THead>
              <Th>Turf</Th>
              <Th hide="md">Price</Th>
              <Th hide="xl">Open hours</Th>
              <Th hide="md">Status</Th>
              <Th align="right">Actions</Th>
            </THead>
            <tbody>
              {paged.map((turf) => (
                <Tr key={turf.id}>
                  <Td className="max-w-[9.5rem] sm:max-w-xs">
                    <div className="flex items-center gap-3">
                      {turf.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={turf.imageUrl}
                          alt=""
                          className="size-11 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <MapPin className="size-5" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium">{turf.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{turf.location}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 md:hidden">
                          <span className="text-xs font-semibold">৳{turf.pricePerHour}/hr</span>
                          <ActiveBadge active={turf.isActive !== false} />
                        </div>
                      </div>
                    </div>
                  </Td>
                  <Td hide="md" className="whitespace-nowrap font-semibold tabular-nums">
                    ৳{turf.pricePerHour}
                    <span className="text-xs font-normal text-muted-foreground"> /hr</span>
                  </Td>
                  <Td hide="xl" className="whitespace-nowrap text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      {turf.openHour === 0 && turf.closeHour === 24
                        ? "24 hours"
                        : `${formatHour(turf.openHour)} – ${formatHour(turf.closeHour)}`}
                    </span>
                  </Td>
                  <Td hide="md">
                    <ActiveBadge active={turf.isActive !== false} />
                  </Td>
                  <Td align="right">
                    <Actions>
                      <IconLink href={`/turfs/${turf.id}`} icon={Eye} label="View public page" />
                      <IconLink href={`${base}/${turf.id}/edit`} icon={Pencil} label="Edit turf" />
                      <IconButton
                        icon={Trash2}
                        label="Delete turf"
                        variant="destructive"
                        disabled={deletingId === turf.id}
                        onClick={() => setDeleteTarget(turf)}
                      />
                    </Actions>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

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
    </>
  );
}
