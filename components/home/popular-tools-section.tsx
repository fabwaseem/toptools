"use client";

import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { usePopularTools, useCategories } from "@/hooks/use-tools";
import { getIconByName } from "@/lib/icon-utils";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function PopularToolsSection() {
  const { data: popularTools = [], isLoading } = usePopularTools(8);
  const { data: categories = [] } = useCategories();

  if (isLoading) {
    return (
      <section className="py-24 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">Loading popular tools...</div>
        </div>
      </section>
    );
  }

  if (popularTools.length === 0) {
    return null;
  }

  return (
    <section className="py-24 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center mb-12">
          <div>
            <Badge className="mb-4 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 rounded-full px-4 py-1">
              <Sparkles className="mr-1.5 h-3 w-3" />
              Most Used
            </Badge>
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Popular Tools
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Tools that our users love and use most frequently.
            </p>
          </div>
          <Button asChild variant="outline" size="lg">
            <Link href="/tools">
              View All Tools
              <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularTools.map((tool, index) => {
            // Construct href from categories[0].slug and tool.slug
            const categorySlug = tool.categories?.[0]?.slug || "other";
            const toolHref = `/tools/${categorySlug}/${tool.slug}`;
            const category = tool.categories?.[0]
              ? categories.find(
                  (cat) => cat.slug === tool.categories?.[0]?.slug || ""
                )
              : null;
            const IconComponent = tool.icon ? getIconByName(tool.icon) : null;

            return (
              <Link
                key={tool.slug || tool.id}
                href={toolHref}
                className="group tool-card flex items-center gap-4 rounded-xl border-2 bg-card p-5 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/50"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div
                  className={cn(
                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-md transition-all duration-300 group-hover:scale-110",
                    category?.gradient || "from-blue-500 to-purple-500"
                  )}
                >
                  {IconComponent ? (
                    <IconComponent className="h-6 w-6 text-white" />
                  ) : (
                    <div className="h-6 w-6 text-white" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold truncate text-base">
                    {tool.name}
                  </h3>
                  <p className="text-sm text-muted-foreground truncate mt-0.5">
                    {tool.description}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground transition-all shrink-0 group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
