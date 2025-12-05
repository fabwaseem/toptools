"use client";

import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { API_BASE_URL } from "@/lib/api";

interface TrackUsageOptions {
  toolSlug: string;
  trackOnMount?: boolean;
}

interface TrackUsagePayload {
  toolSlug: string;
  metadata?: Record<string, unknown>;
}

async function trackToolUsage(payload: TrackUsagePayload) {
  const response = await fetch(`${API_BASE_URL}/api/tools/track`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to track usage");
  }

  return response.json();
}

export function useTrackUsage({
  toolSlug,
  trackOnMount = true,
}: TrackUsageOptions) {
  const hasTracked = useRef(false);

  const mutation = useMutation({
    mutationFn: trackToolUsage,
    onError: (error) => {
      // Silently fail - usage tracking shouldn't break the app
      console.warn("Failed to track usage:", error);
    },
  });

  useEffect(() => {
    if (trackOnMount && !hasTracked.current) {
      hasTracked.current = true;
      mutation.mutate({ toolSlug });
    }
  }, [trackOnMount, toolSlug, mutation]);

  const trackUsage = (metadata?: Record<string, unknown>) => {
    mutation.mutate({ toolSlug, metadata });
  };

  return {
    trackUsage,
    isTracking: mutation.isPending,
  };
}
