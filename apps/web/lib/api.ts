import { ApiClient } from "@shiv-shakti/api-client";
import { useAuthStore } from "@/store";

const defaultApiUrl =
  process.env.NODE_ENV === "production"
    ? "/api/v1"
    : "http://localhost:4000/api/v1";

export const apiClient = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || defaultApiUrl,
  credentials: "include",
  getAccessToken: () => {
    if (typeof window === "undefined") return null;
    return useAuthStore.getState().accessToken;
  },
});
