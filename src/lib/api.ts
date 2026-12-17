import type { Client, ClientInput, ManagedUser, Role, User } from "../types";

function normalizeApiUrl(raw: string | undefined): string {
  const fallback = "http://localhost:3000/api";
  const base = (raw?.trim() || fallback).replace(/\/+$/, "");
  // Evita el error común de configurar la URL base sin el prefijo /api.
  return base.endsWith("/api") ? base : `${base}/api`;
}

const API_URL = normalizeApiUrl(import.meta.env.VITE_API_URL);

export class ApiRequestError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    details?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.details = details;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiRequestError(
      data.error || "Ocurrió un error al comunicarse con el servidor.",
      response.status,
      data.details
    );
  }

  return data as T;
}

export async function login(email: string, password: string) {
  return request<{ token: string; user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  return request<{ token: string; user: User }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export async function fetchCurrentUser(token: string) {
  return request<{ user: User }>("/auth/me", { method: "GET" }, token);
}

export async function fetchClients(token: string, nombreFilter = "") {
  const query = nombreFilter.trim()
    ? `?nombre=${encodeURIComponent(nombreFilter.trim())}`
    : "";
  return request<{ clients: Client[] }>(`/clients${query}`, { method: "GET" }, token);
}

export async function createClient(token: string, input: ClientInput) {
  return request<{ client: Client }>(
    "/clients",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    token
  );
}

export async function updateClient(
  token: string,
  id: number,
  input: ClientInput
) {
  return request<{ client: Client }>(
    `/clients/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
    token
  );
}

export async function deleteClient(token: string, id: number) {
  return request<{ deleted: boolean }>(
    `/clients/${id}`,
    { method: "DELETE" },
    token
  );
}

export async function fetchUsers(token: string) {
  return request<{ users: ManagedUser[] }>("/users", { method: "GET" }, token);
}

export async function updateUserRole(token: string, userId: number, role: Role) {
  return request<{ user: ManagedUser }>(
    `/users/${userId}/role`,
    {
      method: "PATCH",
      body: JSON.stringify({ role }),
    },
    token
  );
}
