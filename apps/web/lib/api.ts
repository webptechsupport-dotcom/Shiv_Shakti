import { ApiClient } from "@shiv-shakti/api-client";
import { useAuthStore } from "@/store";

export const apiClient = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1",
  credentials: "include",
  getAccessToken: () => {
    if (typeof window === "undefined") return null;
    return useAuthStore.getState().accessToken;
  },
});
