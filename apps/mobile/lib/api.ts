import * as SecureStore from "expo-secure-store";
import { ApiClient } from "@shiv-shakti/api-client";

const TOKEN_KEY = "sst_mobile_access_token";

export async function saveAccessToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getAccessToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearAccessToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export const mobileApi = new ApiClient({
  baseUrl: process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000/api/v1",
  credentials: "omit",
  getAccessToken,
});
