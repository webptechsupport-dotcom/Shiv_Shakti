import { ApiClient } from "@shiv-shakti/api-client";
import type { AuthTokensResponse, AuthUser } from "@shiv-shakti/types";

const ADMIN_TOKEN_KEY = "sst_admin_access_token";
const ADMIN_USER_KEY = "sst_admin_user";

export function getAdminAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function getAdminUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function saveAdminSession(tokens: AuthTokensResponse): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_TOKEN_KEY, tokens.accessToken);
  window.localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(tokens.user));
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  window.localStorage.removeItem(ADMIN_USER_KEY);
}

export function isAuthError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const status = (err as { status?: number }).status;
  if (status === 401) return true;
  const msg = err instanceof Error ? err.message.toLowerCase() : "";
  return (
    msg.includes("authentication token") ||
    msg.includes("expired access token") ||
    msg.includes("unauthorized")
  );
}

const defaultApiUrl =
  process.env.NODE_ENV === "production"
    ? "/api/v1"
    : "http://localhost:4000/api/v1";

export const adminApi = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || defaultApiUrl,
  getAccessToken: () => getAdminAccessToken(),
});
