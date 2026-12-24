import axios, { type InternalAxiosRequestConfig } from "axios";

import { RefreshToken } from "@/api/auth/refresh";
import { GATEWAY_BASE_URL } from "@/config/endpoints";
import { clientContextHeaders } from "@/lib/clientContext";
import useAuthStore from "@/store/useAuthStore";

// Extend InternalAxiosRequestConfig so TypeScript accepts the _retry flag.
declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

const api = axios.create({ baseURL: GATEWAY_BASE_URL });

// Who is asking and their token; a header the call sets itself stays.
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.headers.set(clientContextHeaders(), false);
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On a 401, renews the session once and retries; signs out only if the gateway refuses.
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) return Promise.reject(error);

    const original = error.config as InternalAxiosRequestConfig;

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    original._retry = true;
    const renewed = await RefreshToken();
    if (!renewed) {
      await useAuthStore.getState().logout();
      return Promise.reject(error);
    }

    original.headers.Authorization = `Bearer ${renewed.token}`;
    return api(original);
  },
);

export default api;
