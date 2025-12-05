"use client";

import { useQuery } from "@tanstack/react-query";
import { API_BASE_URL } from "@/lib/api";

// Types
interface Tool {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  categories?: Array<{
    id: string;
    slug: string;
    name: string;
  }>;
  isActive: boolean;
  isPopular?: boolean;
  isNew?: boolean;
  isFavorite?: boolean;
  stats?: ToolStats;
  _count?: {
    usages: number;
  };
}

interface ToolStats {
  id: string;
  toolId: string;
  totalUsages: number;
  dailyUsages: number;
  weeklyUsages: number;
  monthlyUsages: number;
  lastUsedAt: string | null;
}

interface GlobalStats {
  totalUsages: number;
  totalTools: number;
  usagesLast24Hours: number;
}

// API functions
async function fetchTools(): Promise<Tool[]> {
  const response = await fetch(`${API_BASE_URL}/api/tools`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch tools");
  }

  return response.json();
}

async function fetchToolBySlug(slug: string): Promise<Tool> {
  const response = await fetch(`${API_BASE_URL}/api/tools/${slug}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch tool");
  }

  return response.json();
}

async function fetchToolStats(slug: string): Promise<ToolStats | null> {
  const response = await fetch(`${API_BASE_URL}/api/tools/${slug}/stats`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch tool stats");
  }

  return response.json();
}

async function fetchPopularTools(limit = 10): Promise<Tool[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/tools/popular?limit=${limit}`,
    {
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch popular tools");
  }

  return response.json();
}

async function fetchNewTools(limit = 10): Promise<Tool[]> {
  const response = await fetch(`${API_BASE_URL}/api/tools/new?limit=${limit}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch new tools");
  }

  return response.json();
}

interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  gradient: string | null;
  toolCount?: number;
}

async function fetchAllCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/api/categories`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }

  return response.json();
}

async function fetchPopularCategories(limit = 10): Promise<Category[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/categories/popular?limit=${limit}`,
    {
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch popular categories");
  }

  return response.json();
}

async function fetchGlobalStats(): Promise<GlobalStats> {
  const response = await fetch(`${API_BASE_URL}/api/tools/stats`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch global stats");
  }

  return response.json();
}

async function fetchToolsByCategory(category: string): Promise<Tool[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/tools/category/${category}`,
    {
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch tools by category");
  }

  return response.json();
}

// Hooks
export function useTools() {
  return useQuery({
    queryKey: ["tools"],
    queryFn: fetchTools,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useTool(slug: string) {
  return useQuery({
    queryKey: ["tool", slug],
    queryFn: () => fetchToolBySlug(slug),
    enabled: !!slug,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useToolStats(slug: string) {
  return useQuery({
    queryKey: ["toolStats", slug],
    queryFn: () => fetchToolStats(slug),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function usePopularTools(limit = 10) {
  return useQuery({
    queryKey: ["popularTools", limit],
    queryFn: () => fetchPopularTools(limit),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useNewTools(limit = 10) {
  return useQuery({
    queryKey: ["newTools", limit],
    queryFn: () => fetchNewTools(limit),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function usePopularCategories(limit?: number) {
  // Always fetch 10 items, then slice as needed
  // This allows multiple components to use the same cached data
  return useQuery({
    queryKey: ["popularCategories", 10], // Always use limit 10 for caching
    queryFn: () => fetchPopularCategories(10),
    staleTime: 1000 * 60 * 10, // 10 minutes
    select: (data) => {
      // Slice the data if a limit is provided
      return limit ? data.slice(0, limit) : data;
    },
  });
}

export function useGlobalStats() {
  return useQuery({
    queryKey: ["globalStats"],
    queryFn: fetchGlobalStats,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useToolsByCategory(category: string) {
  return useQuery({
    queryKey: ["toolsByCategory", category],
    queryFn: () => fetchToolsByCategory(category),
    enabled: !!category,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchAllCategories,
    staleTime: 1000 * 60 * 30, // 30 minutes - categories don't change often
  });
}

export function useCategoryBySlug(slug: string) {
  const { data: categories = [] } = useCategories();
  return categories.find((cat) => cat.slug === slug);
}

export function useToolBySlugs(categorySlug: string, toolSlug: string) {
  // Try to find tool by constructing ID or by slug match
  const { data: allTools = [] } = useTools();

  const tool = allTools.find((t) => {
    // Check if tool belongs to the category and matches slug
    const belongsToCategory = t.categories?.some(
      (cat) => cat.slug === categorySlug
    );
    return belongsToCategory && t.slug === toolSlug;
  });

  return {
    data: tool,
    isLoading: false,
    isError: false,
  };
}
