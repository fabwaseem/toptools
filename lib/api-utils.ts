import { API_BASE_URL } from "./api";

/**
 * API utility functions for fetching data from the backend
 * Centralized to prevent code duplication
 */

export async function fetchToolCount(): Promise<number> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/tools/count`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return 0;
    const data = await response.json();
    return data.count || 0;
  } catch {
    return 0;
  }
}

export async function fetchAllCategories() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return [];
    return response.json();
  } catch {
    return [];
  }
}

export async function fetchCategoryBySlug(slug: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/${slug}`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return null;
    return response.json();
  } catch {
    return null;
  }
}

export async function fetchToolsByCategorySlug(categorySlug: string) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/tools/category/${categorySlug}`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );
    if (!response.ok) return [];
    return response.json();
  } catch {
    return [];
  }
}

export async function fetchAllTools() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/tools`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return [];
    return response.json();
  } catch {
    return [];
  }
}

export async function fetchToolBySlug(slug: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/tools/${slug}`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return null;

    // Check if response has content before parsing
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      return null;
    }

    const text = await response.text();
    if (!text || text.trim() === "") {
      return null;
    }

    try {
      return JSON.parse(text);
    } catch (parseError) {
      console.error("Failed to parse tool JSON:", parseError);
      return null;
    }
  } catch (error) {
    console.error("Failed to fetch tool:", error);
    return null;
  }
}
