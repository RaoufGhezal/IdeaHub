import axios, { type AxiosResponse } from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

// temporary debug
console.log("API:", process.env.NEXT_PUBLIC_API_URL);
console.log("API BASE URL:", baseURL);

export function getWebSocketUrl() {
  const url = new URL("/api/ws", baseURL);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.toString();
}

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response: AxiosResponse<unknown, unknown>) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) throw error;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/register") &&
      !originalRequest.url?.includes("/auth/logout") &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;

      try {
        await api.post("/api/auth/refresh");
        return api(originalRequest);
      } catch {
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);
