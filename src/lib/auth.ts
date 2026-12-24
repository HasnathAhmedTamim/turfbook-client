export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "PLAYER" | "OWNER" | "ADMIN";
  isBlocked?: boolean;
};

export function getDashboardPath(role: AuthUser["role"]) {
  if (role === "ADMIN") return "/admin";
  if (role === "OWNER") return "/owner";
  return "/dashboard";
}

export function getSafeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "";
  }
  return value;
}

export async function getCsrfToken() {
  const response = await fetch("/api/auth/csrf", {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Could not start a secure session");
  }

  const data = (await response.json()) as { csrfToken: string };
  return data.csrfToken;
}

export async function parseError(response: Response) {
  try {
    const data = (await response.json()) as {
      message?: string;
      errors?: Record<string, string[] | undefined>;
    };
    const fieldError = data.errors
      ? Object.values(data.errors).flat().find(Boolean)
      : undefined;
    return fieldError || data.message || "Request failed";
  } catch {
    return "Request failed";
  }
}

export async function registerAccount(input: {
  name: string;
  email: string;
  password: string;
}) {
  const csrfToken = await getCsrfToken();
  const response = await fetch("/api/auth/register", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { user: AuthUser };
}

export async function loginAccount(input: { email: string; password: string }) {
  const csrfToken = await getCsrfToken();
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { user: AuthUser };
}

export async function logoutAccount() {
  const csrfToken = await getCsrfToken();
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }
}

export async function getCurrentUser() {
  const response = await fetch("/api/auth/me", {
    credentials: "include",
    cache: "no-store",
  });

  if (response.status === 401 || response.status === 403) {
    return null;
  }

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const data = (await response.json()) as { user: AuthUser };
  return data.user;
}
