"use client";

import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFavorite } from "@/hooks/use-favorite";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface FavoriteButtonProps {
  toolSlug: string;
  variant?: "default" | "icon";
  className?: string;
}

export function FavoriteButton({
  toolSlug,
  variant = "icon",
  className,
}: FavoriteButtonProps) {
  const { isFavorited, isLoading, toggleFavorite, isAuthenticated } =
    useFavorite({ toolSlug });

  if (variant === "icon") {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFavorite}
              disabled={isLoading}
              className={cn(
                "relative",
                isFavorited && "text-red-500 hover:text-red-600",
                className
              )}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Heart
                  className={cn("h-5 w-5", isFavorited && "fill-current")}
                />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {!isAuthenticated
              ? "Sign in to save favorites"
              : isFavorited
                ? "Remove from favorites"
                : "Add to favorites"}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Button
      variant={isFavorited ? "default" : "outline"}
      onClick={toggleFavorite}
      disabled={isLoading}
      className={cn(
        isFavorited && "bg-red-500 hover:bg-red-600 text-white",
        className
      )}
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Heart
          className={cn("mr-2 h-4 w-4", isFavorited && "fill-current")}
        />
      )}
      {isFavorited ? "Favorited" : "Add to Favorites"}
    </Button>
  );
}

