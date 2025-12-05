"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
import { API_BASE_URL } from "@/lib/api";
import toast from "react-hot-toast";

interface UseFavoriteOptions {
  toolSlug: string;
}

// API functions
async function checkFavoriteStatus(
  toolSlug: string
): Promise<{ favorited: boolean }> {
  const response = await fetch(
    `${API_BASE_URL}/api/favorites/${toolSlug}/check`,
    {
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to check favorite status");
  }

  return response.json();
}

async function toggleFavoriteStatus(
  toolSlug: string
): Promise<{ favorited: boolean }> {
  const response = await fetch(
    `${API_BASE_URL}/api/favorites/${toolSlug}/toggle`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to toggle favorite");
  }

  return response.json();
}

export function useFavorite({ toolSlug }: UseFavoriteOptions) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const isAuthenticated = !!session?.user;

  // Query for checking favorite status
  const { data, isLoading: isChecking } = useQuery({
    queryKey: ["favorite", toolSlug],
    queryFn: () => checkFavoriteStatus(toolSlug),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Mutation for toggling favorite
  const toggleMutation = useMutation({
    mutationFn: () => toggleFavoriteStatus(toolSlug),
    onMutate: async () => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["favorite", toolSlug] });

      // Snapshot the previous value
      const previousFavorite = queryClient.getQueryData<{ favorited: boolean }>(
        ["favorite", toolSlug]
      );

      // Optimistically update
      queryClient.setQueryData(["favorite", toolSlug], {
        favorited: !previousFavorite?.favorited,
      });

      return { previousFavorite };
    },
    onError: (error, _, context) => {
      // Rollback on error
      if (context?.previousFavorite) {
        queryClient.setQueryData(
          ["favorite", toolSlug],
          context.previousFavorite
        );
      }
      console.error("Failed to toggle favorite:", error);
      toast.error("Failed to update favorites");
    },
    onSuccess: (data) => {
      // Invalidate favorites list
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success(
        data.favorited ? "Added to favorites" : "Removed from favorites"
      );
    },
  });

  const toggleFavorite = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to save favorites");
      return;
    }
    toggleMutation.mutate();
  };

  return {
    isFavorited: data?.favorited ?? false,
    isLoading: isChecking || toggleMutation.isPending,
    toggleFavorite,
    isAuthenticated,
  };
}

// Hook for fetching user's favorites list
export function useFavorites() {
  const { data: session } = useSession();
  const isAuthenticated = !!session?.user;

  return useQuery({
    queryKey: ["favorites"],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/favorites`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch favorites");
      }

      return response.json();
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
