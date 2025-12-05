/**
 * API Configuration for TopTools Backend
 */

// Backend API base URL - defaults to local development
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

/**
 * Build full API URL for backend endpoints
 */
export function getApiUrl(endpoint: string): string {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}/api${cleanEndpoint}`;
}

/**
 * API endpoints for TopTools backend services
 */
export const apiEndpoints = {
  // Health check
  health: getApiUrl("/"),

  // Auth endpoints (handled by Better Auth)
  auth: {
    signIn: `${API_BASE_URL}/api/auth/sign-in/email`,
    signUp: `${API_BASE_URL}/api/auth/sign-up/email`,
    signOut: `${API_BASE_URL}/api/auth/sign-out`,
    session: `${API_BASE_URL}/api/auth/get-session`,
  },

  // PDF endpoints
  pdf: {
    protect: getApiUrl("/pdf/protect"),
    unlock: getApiUrl("/pdf/unlock"),
  },

  // Tools endpoints
  tools: {
    list: getApiUrl("/tools"),
    stats: getApiUrl("/tools/stats"),
    popular: getApiUrl("/tools/popular"),
    byCategory: (category: string) => getApiUrl(`/tools/category/${category}`),
    bySlug: (slug: string) => getApiUrl(`/tools/${slug}`),
    track: getApiUrl("/tools/track"),
  },

  // Categories endpoints
  categories: {
    list: getApiUrl("/categories"),
    popular: getApiUrl("/categories/popular"),
    bySlug: (slug: string) => getApiUrl(`/categories/${slug}`),
  },

  // Favorites endpoints
  favorites: {
    list: getApiUrl("/favorites"),
    add: (slug: string) => getApiUrl(`/favorites/${slug}`),
    remove: (slug: string) => getApiUrl(`/favorites/${slug}`),
    toggle: (slug: string) => getApiUrl(`/favorites/${slug}/toggle`),
    check: (slug: string) => getApiUrl(`/favorites/${slug}/check`),
  },

  // Audio endpoints
  audio: {
    convert: getApiUrl("/audio/convert"),
  },

  // S3 endpoints
  s3: {
    presignedUploadUrl: getApiUrl("/s3/presigned-url/upload"),
    presignedDownloadUrl: getApiUrl("/s3/presigned-url/download"),
    download: (key: string, filename?: string) =>
      getApiUrl(
        `/s3/download?key=${encodeURIComponent(key)}${
          filename ? `&filename=${encodeURIComponent(filename)}` : ""
        }`
      ),
  },
} as const;

/**
 * Helper to track tool usage
 */
export async function trackToolUsage(
  toolSlug: string,
  userId?: string,
  metadata?: Record<string, unknown>
) {
  try {
    await fetch(apiEndpoints.tools.track, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        toolSlug,
        userId,
        metadata,
      }),
    });
  } catch (error) {
    console.error("Failed to track tool usage:", error);
  }
}
