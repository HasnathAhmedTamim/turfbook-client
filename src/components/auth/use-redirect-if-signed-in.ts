"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCurrentUser, getDashboardPath, getSafeNextPath } from "@/lib/auth";

/** Signed-in users should not see the login/register forms; send them onward. */
export function useRedirectIfSignedIn() {
  const router = useRouter();
  const next = useSearchParams().get("next");

  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then((user) => {
        if (!cancelled && user) router.replace(getSafeNextPath(next) || getDashboardPath(user.role));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [next, router]);
}
