import { getCsrfToken, parseError } from "@/lib/auth";
import { TurfListItem } from "@/lib/api";

export type TurfFormInput = {
  name: string;
  description: string;
  location: string;
  pricePerHour: string;
  imageUrl: string;
  openHour: string;
  closeHour: string;
  isActive: boolean;
};

export async function getMyTurfs() {
  const response = await fetch("/api/turfs/mine", {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{ success: boolean; turfs: TurfListItem[] }>;
}

export async function createTurf(input: TurfFormInput) {
  const csrfToken = await getCsrfToken();
  const response = await fetch("/api/turfs", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      ...input,
      pricePerHour: Number(input.pricePerHour),
      openHour: Number(input.openHour),
      closeHour: Number(input.closeHour),
    }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{ success: boolean; turf: TurfListItem }>;
}

export async function updateTurf(id: string, input: TurfFormInput) {
  const csrfToken = await getCsrfToken();
  const response = await fetch(`/api/turfs/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      ...input,
      pricePerHour: Number(input.pricePerHour),
      openHour: Number(input.openHour),
      closeHour: Number(input.closeHour),
    }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{ success: boolean; turf: TurfListItem }>;
}

export async function deleteTurf(id: string) {
  const csrfToken = await getCsrfToken();
  const response = await fetch(`/api/turfs/${id}`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }
}
