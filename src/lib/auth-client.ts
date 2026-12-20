import { createAuthClient } from "better-auth/react";

// In the browser, omit baseURL so requests go to same-origin /api/auth
// (proxied to the Express backend by next.config.ts rewrites), keeping
// OAuth state and session cookies first-party in Firefox/Safari/Chrome.
export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : (
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
        ).replace(/\/api\/?$/, ""),
  fetchOptions: {
    credentials: "include",
  },
});