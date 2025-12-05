"use client";

import Link from "next/link";
import { Heart, Loader2, ArrowRight } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { useSession } from "@/lib/auth-client";
import { useFavorites } from "@/hooks/use-favorite";
import { API_BASE_URL } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Tool {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string;
}

export default function FavoritesPage() {
  const { data: session, isPending: isSessionLoading } = useSession();
  const queryClient = useQueryClient();
  const { data: favorites = [], isLoading: isFavoritesLoading } =
    useFavorites();

  const removeFavoriteMutation = useMutation({
    mutationFn: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/api/favorites/${slug}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to remove favorite");
      return response.json();
    },
    onSuccess: (_, slug) => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      queryClient.invalidateQueries({ queryKey: ["favorite", slug] });
      toast.success("Removed from favorites");
    },
    onError: () => {
      toast.error("Failed to remove from favorites");
    },
  });

  const getToolUrl = (slug: string, category: string) => {
    const categoryMap: Record<string, string> = {
      image: "image",
      pdf: "pdf",
      text: "text",
      dev: "dev",
    };
    const cat = categoryMap[category] || category;

    // Handle slug mapping
    const slugMap: Record<string, string> = {
      "case-converter": "case-converter",
      "word-counter": "counter",
      "text-diff": "diff",
      "lorem-generator": "lorem-generator",
      "json-formatter": "json-formatter",
      base64: "base64",
      "code-minifier": "minifier",
    };
    const finalSlug = slugMap[slug] || slug.replace(`${category}-`, "");
    return `/tools/${cat}/${finalSlug}`;
  };

  const isLoading = isSessionLoading || isFavoritesLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Heart className="h-8 w-8 text-muted-foreground" />
            </div>
            <CardTitle className="mt-4">Sign in to view favorites</CardTitle>
            <CardDescription>
              Create an account or sign in to save your favorite tools
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild className="w-full">
              <Link href="/auth/sign-in">Sign in</Link>
            </Button>
            <Button variant="outline" asChild className="w-full">
              <Link href="/auth/sign-up">Create account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className=" text-center">
        <Badge
          variant="secondary"
          className="mb-4 gap-2 rounded-full px-4 py-1.5"
        >
          <Heart className="h-3.5 w-3.5" />
          My Favorites
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Your Favorite Tools
        </h1>
        <p className="mt-4 text-muted-foreground">
          Quick access to the tools you use most
        </p>
      </div>

      <div className="mx-auto mt-12 ">
        {favorites.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Heart className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No favorites yet</h3>
              <p className="mt-2 text-muted-foreground">
                Start adding tools to your favorites for quick access
              </p>
              <Button asChild className="mt-6">
                <Link href="/tools">
                  Browse Tools
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {(favorites as Tool[]).map((tool) => (
              <Card key={tool.id} className="group relative">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge variant="outline" className="mb-2">
                        {tool.category}
                      </Badge>
                      <CardTitle className="text-lg">{tool.name}</CardTitle>
                      {tool.description && (
                        <CardDescription className="mt-1">
                          {tool.description}
                        </CardDescription>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                      onClick={() => removeFavoriteMutation.mutate(tool.slug)}
                      disabled={removeFavoriteMutation.isPending}
                    >
                      {removeFavoriteMutation.isPending ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Heart className="h-5 w-5 fill-current" />
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={getToolUrl(tool.slug, tool.category)}>
                      Open Tool
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
