import axios, { type AxiosRequestConfig } from "axios";
import { API_BASE_URL, SITE_URL } from "@/lib/api/config";
import { getAccessToken } from "@/lib/auth/token-storage";

function gradpadFrontendOrigin(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return SITE_URL;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json; version=v1",
  },
});

api.interceptors.request.use((config) => {
  const origin = gradpadFrontendOrigin();
  config.headers.set("Origin", origin);
  config.headers.set("X-Gradpad-Frontend", origin);
  return config;
});

export async function apiGet<T = unknown>(path: string, config?: AxiosRequestConfig) {
  const token = getAccessToken();
  return api.get<T>(path, {
    ...config,
    headers: {
      ...config?.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

export async function apiPost<T = unknown>(
  path: string,
  data?: unknown,
  config?: AxiosRequestConfig,
) {
  const token = getAccessToken();
  return api.post<T>(path, data, {
    ...config,
    headers: {
      ...config?.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}
