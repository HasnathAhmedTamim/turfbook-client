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
  isActive?: boolean;
  ownerId?: string;
  owner?: { name: string };
};

export type TurfListResponse = {
  success: boolean;
  turfs: TurfListItem[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type TurfQuery = {
  q?: string;
  location?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
  limit?: string;
  date?: string;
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

function toSearchParams(query: TurfQuery) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return params.toString();
}

export async function getTurfs(query: TurfQuery = {}) {
  const search = toSearchParams(query);
  const response = await fetch(`${API_URL}/api/turfs${search ? `?${search}` : ""}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Could not load turfs");
  }

  return response.json() as Promise<TurfListResponse>;
}

export async function getFeaturedTurfs() {
  return getTurfs({ limit: "6", sort: "newest" });
}

export async function getTurfById(id: string) {
  const response = await fetch(`${API_URL}/api/turfs/${id}`, {
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Could not load turf");
  }

  return response.json() as Promise<{ success: boolean; turf: TurfListItem }>;
}
