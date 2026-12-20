import axios from "axios";

const rawApiUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
)
  .trim()
  .replace(/\/+$/, "");

const ABSOLUTE_API_URL = rawApiUrl.endsWith("/api")
  ? rawApiUrl
  : `${rawApiUrl}/api`;

// In the browser, call same-origin /api (proxied by next.config.ts rewrites)
// so auth cookies stay first-party across Firefox/Safari/Chrome.
const API_BASE_URL =
  typeof window !== "undefined" ? "/api" : ABSOLUTE_API_URL;

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token on client-side requests
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("salonbook_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Helper to handle 401/403 token expiration cleanly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== "undefined" && error.response?.status === 401) {
      localStorage.removeItem("salonbook_token");
      localStorage.removeItem("salonbook_user");
    }
    return Promise.reject(error);
  },
);

export default api;
