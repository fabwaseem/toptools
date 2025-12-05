"use client";

import Link from "next/link";
import { ChevronRight, LucideIcon } from "lucide-react";
import { FavoriteButton } from "./favorite-button";
import { useTrackUsage } from "@/hooks/use-track-usage";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ToolHeaderProps {
  title: string;
  description: string;
  toolSlug: string;
  icon: LucideIcon;
  gradient: string;
  category?: {
    name: string;
    href: string;
  };
}

export function ToolHeader({
  title,
  description,
  toolSlug,
  icon: Icon,
  gradient,
  category,
}: ToolHeaderProps) {
  // Track usage on component mount
  useTrackUsage({ toolSlug });

  return (
    <div className="relative border-b overflow-hidden">
      {/* Background decoration - subtle gradient only */}
      <div
        className={cn(
          "absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10 blur-3xl",
          gradient.includes("pink")
            ? "bg-pink-500"
            : gradient.includes("blue")
            ? "bg-blue-500"
            : gradient.includes("emerald")
            ? "bg-emerald-500"
            : gradient.includes("amber")
            ? "bg-amber-500"
            : "bg-violet-500"
        )}
      />

      <div className="relative container mx-auto px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb - compact on mobile with truncation */}
        <nav className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm text-muted-foreground mb-4 sm:mb-6 min-w-0">
          <Link
            href="/"
            className="hover:text-foreground transition-colors rounded px-1 sm:px-1.5 py-0.5 hover:bg-accent whitespace-nowrap shrink-0"
          >
            Home
          </Link>
          <ChevronRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
          <Link
            href="/tools"
            className="hover:text-foreground transition-colors rounded px-1 sm:px-1.5 py-0.5 hover:bg-accent whitespace-nowrap shrink-0"
          >
            Tools
          </Link>
          {category && (
            <>
              <ChevronRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <Link
                href={category.href}
                className="hover:text-foreground transition-colors rounded px-1 sm:px-1.5 py-0.5 hover:bg-accent truncate min-w-0 max-w-[120px] sm:max-w-none"
                title={category.name}
              >
                {category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
          <span
            className="text-foreground font-medium px-1 sm:px-1.5 py-0.5 truncate min-w-0 flex-1"
            title={title}
          >
            {title}
          </span>
        </nav>

        <div className="flex flex-col gap-4 sm:gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3 sm:gap-5 min-w-0 flex-1">
            {/* Icon with glow effect - smaller on mobile */}
            <div
              className={cn(
                "relative flex h-12 w-12 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br shadow-xl",
                gradient
              )}
            >
              <div
                className={cn(
                  "absolute inset-0 rounded-xl sm:rounded-2xl bg-gradient-to-br opacity-50 blur-xl -z-10",
                  gradient
                )}
              />
              <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>

            <div className="min-w-0 flex-1">
              {/* Title with badge */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight truncate min-w-0">
                  {title}
                </h1>
                <Badge
                  variant="outline"
                  className="bg-primary/5 border-primary/20 text-primary font-medium text-xs sm:text-sm shrink-0"
                >
                  Free
                </Badge>
              </div>

              {/* Description */}
              <p className="mt-1.5 sm:mt-2 text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          {/* Favorite button - full width on mobile */}
          <div className="w-full sm:w-auto">
            <FavoriteButton
              toolSlug={toolSlug}
              variant="default"
              className="w-full sm:w-auto shrink-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
