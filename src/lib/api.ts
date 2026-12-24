const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export type TurfListItem = {
  id: string;
  name: string;
  description: string;
  location: string;
  pricePerHour: string;
  imageUrl: string | null;
  openHour: number;
  closeHour: number;
};

export async function getHealth() {
  const response = await fetch(`${API_URL}/health`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("API health check failed");
  }

  return response.json() as Promise<{
    success: boolean;
    message: string;
    database: string;
  }>;
}

export async function getFeaturedTurfs() {
  const response = await fetch(`${API_URL}/api/turfs`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Could not load turfs");
  }

  return response.json() as Promise<{
    success: boolean;
    turfs: TurfListItem[];
  }>;
}
