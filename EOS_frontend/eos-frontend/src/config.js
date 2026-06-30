// Central runtime config. Override in production by setting VITE_API_ORIGIN
// at build time (e.g. in a .env file or CI). Falls back to local dev.
export const API_ORIGIN =
  import.meta.env.VITE_API_ORIGIN || "http://localhost:8080";

export const API_BASE = `${API_ORIGIN}/api`;

// OAuth2 authorization entry points (server-driven redirect flow).
export const oauthUrl = (provider) =>
  `${API_ORIGIN}/oauth2/authorization/${provider}`;
