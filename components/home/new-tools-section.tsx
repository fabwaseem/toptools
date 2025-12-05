"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useNewTools, useCategories } from "@/hooks/use-tools";
import { getIconByName } from "@/lib/icon-utils";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function NewToolsSection() {
  const { data: newTools = [], isLoading } = useNewTools(6);
  const { data: categories = [] } = useCategories();

  if (isLoading) {
    return null;
  }

  if (newTools.length === 0) {
    return null;
  }

  return (
    <section className="py-24 sm:py-32 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center mb-12">
          <div>
            <Badge className="mb-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 rounded-full px-4 py-1">
              <Sparkles className="mr-1.5 h-3 w-3" />
              Just Added
            </Badge>
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
              New Tools
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Check out our latest additions to the toolkit.
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {newTools.map((tool, index) => {
            // Construct href from categories[0].slug and tool.slug
            const categorySlug = tool.categories?.[0]?.slug || "other";
            const toolHref = `/tools/${categorySlug}/${tool.slug}`;
            const category = tool.categories?.[0]
              ? categories.find((cat) => cat.slug === tool?.categories?.[0]?.slug)
              : null;
            const IconComponent = tool.icon ? getIconByName(tool.icon) : null;

            return (
              <Link
                key={tool.slug || tool.id}
                href={toolHref}
                className="group tool-card relative rounded-2xl border-2 bg-card p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 hover:border-primary/50"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Badge className="absolute right-4 top-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 animate-pulse">
                  New
                </Badge>
                <div
                  className={cn(
                    "flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg transition-transform duration-300 group-hover:scale-110",
                    category?.gradient || "from-blue-500 to-purple-500"
                  )}
                >
                  {IconComponent ? (
                    <IconComponent className="h-7 w-7 text-white" />
                  ) : (
                    <div className="h-7 w-7 text-white" />
                  )}
                </div>
                <h3 className="mt-6 text-xl font-semibold">{tool.name}</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {tool.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

