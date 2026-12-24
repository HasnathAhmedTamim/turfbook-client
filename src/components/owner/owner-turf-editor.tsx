"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TurfForm } from "@/components/owner/turf-form";
import { AuthUser, getCurrentUser, getDashboardPath, parseError } from "@/lib/auth";
import { TurfListItem } from "@/lib/api";

export function OwnerTurfEditor({ turfId }: { turfId?: string }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [turf, setTurf] = useState<TurfListItem | undefined>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          router.replace(`/login?next=${turfId ? `/owner/turfs/${turfId}/edit` : "/owner/turfs/new"}`);
          return;
        }
        if (currentUser.role !== "OWNER" && currentUser.role !== "ADMIN") {
          router.replace(getDashboardPath(currentUser.role));
          return;
        }
        setUser(currentUser);

        if (turfId) {
          const response = await fetch(`/api/turfs/${turfId}`, {
            credentials: "include",
            cache: "no-store",
          });
          if (response.status === 404) {
            setError("Turf not found");
            return;
          }
          if (!response.ok) {
            throw new Error(await parseError(response));
          }
          const data = (await response.json()) as { turf: TurfListItem };
          if (currentUser.role !== "ADMIN" && data.turf.ownerId !== currentUser.id) {
            setError("You can only edit your own turf");
            return;
          }
          setTurf(data.turf);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load this page");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [router, turfId]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading turf form...</p>;
  }

  if (error) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-destructive">{error}</p>
        <Link href="/owner/turfs" className="text-sm text-primary hover:underline">
          Back to my turfs
        </Link>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{turf ? "Edit turf" : "Add a turf"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Players will see these details on the listing and turf page.
        </p>
      </div>
      <TurfForm turf={turf} />
    </div>
  );
}
