export type User = {
  id: number;
  name: string;
  email: string;
  role: "student" | "organizer" | "admin";
  is_active: boolean;
  student_number: string | null;
  program: string | null;
  year_level: number | null;
};

export type AuthResponse = {
  user: User;
  redirect_to: string;
  message?: string;
};

type ErrorResponse = {
  message?: string;
  errors?: Record<string, string[]>;
};

export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  const response = await fetch(`/backend${path}`, {
    ...options,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    const error: ErrorResponse = await response.json().catch(() => ({
      message: `Request failed with HTTP ${response.status}.`,
    }));

    throw new ApiError(
      error.message ?? "The request failed.",
      response.status,
      error.errors ?? {},
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

async function getCsrfToken(): Promise<string> {
  await request<void>("/sanctum/csrf-cookie");

  const cookie = document.cookie
    .split("; ")
    .find((value) => value.startsWith("XSRF-TOKEN="));

  if (!cookie) {
    throw new Error(
      "The security cookie is missing. Check your session configuration.",
    );
  }

  return decodeURIComponent(cookie.slice("XSRF-TOKEN=".length));
}

async function post<T>(
  path: string,
  body: Record<string, unknown> = {},
): Promise<T> {
  const token = await getCsrfToken();

  return request<T>(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: JSON.stringify(body),
  });
}

export function getCurrentUser(): Promise<AuthResponse> {
  return request<AuthResponse>("/api/user");
}

export function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  return post<AuthResponse>("/auth/login", {
    email,
    password,
  });
}

export function logout(): Promise<void> {
  return post<void>("/auth/logout");
}