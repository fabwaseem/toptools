"use client";

import {
  useState,
  Suspense,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  Search,
  Sparkles,
  Filter,
  X,
  ChevronRight,
  Grid3x3,
  List,
  ArrowLeft,
  TrendingUp,
  Clock,
  Layers,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useCategories } from "@/hooks/use-tools";
import {
  usePopularTools,
  useTools,
  useToolsByCategory,
} from "@/hooks/use-tools";
import { getIconByName } from "@/lib/icon-utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ViewMode = "grid" | "list";

function ToolsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Get initial values from URL
  const categoryParam = searchParams.get("category");
  const searchParam = searchParams.get("search") || "";

  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    categoryParam
  );
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update URL query parameters
  const updateURL = useCallback(
    (updates: { search?: string; category?: string | null }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (updates.search !== undefined) {
        if (updates.search) {
          params.set("search", updates.search);
        } else {
          params.delete("search");
        }
      }

      if (updates.category !== undefined) {
        if (updates.category) {
          params.set("category", updates.category);
        } else {
          params.delete("category");
        }
      }

      const newURL = params.toString()
        ? `${pathname}?${params.toString()}`
        : pathname;

      router.replace(newURL, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Sync state from URL on external navigation (browser back/forward)
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    const urlCategory = searchParams.get("category");

    setSearchQuery((prev) => {
      if (prev !== urlSearch) {
        return urlSearch;
      }
      return prev;
    });

    setSelectedCategory((prev) => {
      if (prev !== urlCategory) {
        return urlCategory;
      }
      return prev;
    });
  }, [searchParams]);

  // Fetch tools and categories from API
  const { data: allTools = [], isLoading: isLoadingTools } = useTools();
  const { data: popularTools = [] } = usePopularTools(10);
  const { data: categories = [] } = useCategories();

  // Get category slug from selected category ID
  const selectedCategoryData = selectedCategory
    ? categories.find(
        (c) => c.slug === selectedCategory || c.id === selectedCategory
      )
    : null;
  const categorySlug = selectedCategoryData?.slug || selectedCategory;

  // Fetch tools by category if category is selected
  const { data: categoryTools = [] } = useToolsByCategory(categorySlug || "");

  // Determine which tools to use (category-specific or all)
  const toolsToFilter =
    selectedCategory && categorySlug ? categoryTools : allTools;

  // Memoize filtered tools
  const filteredTools = useMemo(() => {
    if (isLoadingTools) return [];

    return toolsToFilter.filter((tool) => {
      // Search filter
      const matchesSearch =
        !searchQuery ||
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tool.description &&
          tool.description.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category filter is already handled by API if category is selected
      return matchesSearch;
    });
  }, [toolsToFilter, searchQuery, isLoadingTools]);

  return (
    <div className="relative min-h-screen">
      {/* Enhanced Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-transparent rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-1/4 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-violet-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      <div className="relative container mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Compact Header Bar with Search and Filters */}
        <div className="mb-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Link
              href="/"
              className="hover:text-foreground transition-colors flex items-center gap-1"
            >
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground font-medium">Tools</span>
          </div>

          {/* Compact Title and Stats */}
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div className="flex items-center gap-4">
            {selectedCategoryData ? (
                <>
                <div
                  className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg",
                      selectedCategoryData.gradient ||
                        "from-blue-500 to-purple-500"
                  )}
                >
                    {selectedCategoryData.icon ? (
                      (() => {
                        const IconComponent = getIconByName(
                          selectedCategoryData.icon
                        );
                        return IconComponent ? (
                          <IconComponent className="h-5 w-5 text-white" />
                        ) : null;
                      })()
                    ) : (
                      <Layers className="h-5 w-5 text-white" />
                    )}
                </div>
                  <div>
                    <h1 className="text-2xl font-bold">
                {selectedCategoryData.name}
          </h1>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {selectedCategoryData.description}
                    </p>
                  </div>
                </>
              ) : (
                <div>
                  <h1 className="text-2xl font-bold">All Tools</h1>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Browse our complete collection of free online tools
                  </p>
                </div>
              )}
            </div>
            <Badge
              variant="outline"
              className="rounded-full px-4 py-1.5 text-sm font-medium border-primary/30 bg-primary/5"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              {isLoadingTools ? "..." : filteredTools.length} Tools
            </Badge>
        </div>

          {/* Compact Search and Filter Bar */}
          <Card className="border-2 bg-card/50 backdrop-blur-sm p-4">
            <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          {/* Search Input */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => {
                const value = e.target.value;
                setSearchQuery(value);

                if (searchTimeoutRef.current) {
                  clearTimeout(searchTimeoutRef.current);
                }

                searchTimeoutRef.current = setTimeout(() => {
                  updateURL({ search: value });
                }, 300);
              }}
              onBlur={() => {
                if (searchTimeoutRef.current) {
                  clearTimeout(searchTimeoutRef.current);
                }
                updateURL({ search: searchQuery });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (searchTimeoutRef.current) {
                    clearTimeout(searchTimeoutRef.current);
                  }
                  updateURL({ search: searchQuery });
                }
              }}
                  className="h-10 pl-10 pr-10 rounded-lg border-2 focus:border-primary/50 bg-background"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-md hover:bg-accent"
                onClick={() => {
                  if (searchTimeoutRef.current) {
                    clearTimeout(searchTimeoutRef.current);
                  }
                  setSearchQuery("");
                  updateURL({ search: "" });
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

              {/* Category Filter Dropdown */}
              <div className="flex items-center gap-3">
                <Select
                  value={selectedCategory || "all"}
                  onValueChange={(value) => {
                    const newCategory = value === "all" ? null : value;
                setSelectedCategory(newCategory);
                updateURL({ category: newCategory });
              }}
            >
                  <SelectTrigger className="w-[240px] h-10 rounded-lg border-2 bg-background">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {selectedCategoryData && selectedCategoryData.icon ? (
                        (() => {
                          const IconComponent = getIconByName(
                            selectedCategoryData.icon
                          );
                          return IconComponent ? (
                            <IconComponent className="h-4 w-4 shrink-0 text-muted-foreground" />
                          ) : (
                            <Layers className="h-4 w-4 shrink-0 text-muted-foreground" />
                          );
                        })()
                      ) : (
                        <Layers className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <SelectValue placeholder="All Categories">
                        {selectedCategoryData
                          ? selectedCategoryData.name
                          : "All Categories"}
                      </SelectValue>
                    </div>
                  </SelectTrigger>
                  <SelectContent className="max-h-[400px]">
                    <SelectItem value="all">
                      <div className="flex items-center gap-2 w-full">
                        <Layers className="h-4 w-4 shrink-0" />
                        <span className="flex-1">All Categories</span>
                        <Badge
                          variant="secondary"
                          className="ml-auto h-5 px-1.5 text-xs rounded-full shrink-0"
                        >
                          {isLoadingTools ? "..." : allTools.length}
                        </Badge>
                      </div>
                    </SelectItem>
                    {categories.map((category) => {
                      const CategoryIcon = category.icon
                        ? getIconByName(category.icon)
                        : null;
                      return (
                        <SelectItem key={category.id} value={category.slug}>
                          <div className="flex items-center gap-2 w-full">
                            {CategoryIcon ? (
                              <CategoryIcon className="h-4 w-4 shrink-0" />
                            ) : (
                              <Layers className="h-4 w-4 shrink-0" />
                            )}
                            <span className="flex-1 truncate">
                              {category.name}
                            </span>
                            <Badge
                              variant="secondary"
                              className="ml-auto h-5 px-1.5 text-xs rounded-full shrink-0"
                            >
                              {category.toolCount || 0}
                            </Badge>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>

                {/* View Mode Toggle */}
                <div className="flex items-center gap-1 border rounded-lg p-1 bg-background">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="icon"
                    className="h-8 w-8 rounded-md"
                    onClick={() => setViewMode("grid")}
                    title="Grid view"
                  >
                    <Grid3x3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="icon"
                    className="h-8 w-8 rounded-md"
                    onClick={() => setViewMode("list")}
                    title="List view"
                  >
                    <List className="h-4 w-4" />
            </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Results Stats */}
        {(searchQuery || selectedCategory) && (
          <Card className="mb-4 border bg-card/50 backdrop-blur-sm">
            <CardContent className="px-4 py-2.5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-xs font-medium">
                      Showing{" "}
                      <span className="text-primary font-semibold">
                        {filteredTools.length}
                      </span>{" "}
                      of {isLoadingTools ? "..." : allTools.length} tools
                    </span>
                  </div>
                  {searchQuery && (
                    <div className="flex items-center gap-1.5">
                      <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="text-xs text-muted-foreground">
                        "{searchQuery}"
                      </span>
                    </div>
                  )}
                  {selectedCategoryData && (
                    <div className="flex items-center gap-1.5">
                      {selectedCategoryData.icon
                        ? (() => {
                            const IconComponent = getIconByName(
                              selectedCategoryData.icon
                            );
                            return IconComponent ? (
                              <IconComponent className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            ) : null;
                          })()
                        : null}
                      <span className="text-xs text-muted-foreground">
                        {selectedCategoryData.name}
                      </span>
                    </div>
                  )}
                </div>
              <Button
                  variant="outline"
                size="sm"
                  className="rounded-full h-7 px-3 text-xs"
                onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory(null);
                    updateURL({ search: "", category: null });
                }}
              >
                  <X className="mr-1.5 h-3 w-3" />
                  Clear Filters
              </Button>
          </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Access Popular Tools */}
        {!searchQuery && !selectedCategory && popularTools.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                Popular Tools
              </h2>
        </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
              {popularTools.slice(0, 6).map((tool) => {
                // Construct href from categories[0].slug and tool.slug
                const categorySlug = tool.categories?.[0]?.slug || "other";
                const toolHref = `/tools/${categorySlug}/${tool.slug}`;
                const IconComponent = tool.icon
                  ? getIconByName(tool.icon)
                  : null;

                return (
                  <Link
                    key={tool.slug || tool.id}
                    href={toolHref}
                    className="group relative rounded-xl border-2 bg-card/50 backdrop-blur-sm p-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/50"
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br shadow-md transition-transform duration-300 group-hover:scale-110 mb-3",
                        tool.categories && tool.categories[0]
                          ? categories.find(
                              (cat) => cat.slug === tool.categories?.[0]?.slug
                            )?.gradient || "from-blue-500 to-purple-500"
                          : "from-blue-500 to-purple-500"
                      )}
                    >
                      {IconComponent ? (
                        <IconComponent className="h-5 w-5 text-white" />
                      ) : (
                        <div className="h-5 w-5 text-white" />
                      )}
                    </div>
                    <h3 className="font-semibold text-sm truncate">
                      {tool.name}
                    </h3>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoadingTools ? (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
              <p className="mt-4 text-muted-foreground">Loading tools...</p>
            </div>
          </div>
        ) : filteredTools.length > 0 ? (
          /* Tools Grid/List */
        <div
            key={`tools-${selectedCategory || "all"}-${searchQuery}`}
            className={cn(
              viewMode === "grid"
                ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
                : "space-y-3"
            )}
        >
            {filteredTools.map((tool, index) => {
              // Construct href from categories[0].slug and tool.slug
              const categorySlug = tool.categories?.[0]?.slug || "other";
              const toolHref = `/tools/${categorySlug}/${tool.slug}`;
              const ToolIcon = tool.icon ? getIconByName(tool.icon) : null;
              const category =
                tool.categories && tool.categories[0]
                  ? categories.find(
                      (cat) => cat.slug === tool.categories?.[0]?.slug
                    )
                  : null;

              return (
            <Link
                  key={tool.slug || tool.id}
                  href={toolHref}
                  className={cn(
                    "group tool-card relative rounded-2xl border-2 bg-card/80 backdrop-blur-sm transition-all duration-300",
                    viewMode === "grid"
                      ? "p-5 hover:shadow-2xl hover:-translate-y-1 hover:border-primary/50"
                      : "flex items-center gap-4 p-4 hover:shadow-xl hover:border-primary/50"
                  )}
              style={{ animationDelay: `${index * 0.02}s` }}
            >
                  {/* Badges - Show badges based on tool flags from API */}
              {(tool.isNew || tool.isPopular) && (
                    <div
                      className={cn(
                        "absolute",
                        viewMode === "grid" ? "right-3 top-3" : "right-4 top-4"
                      )}
                    >
                  {tool.isNew && (
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 animate-pulse">
                      New
                    </Badge>
                  )}
                  {tool.isPopular && !tool.isNew && (
                    <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                </div>
              )}

              {/* Icon */}
              <div
                className={cn(
                      "flex items-center justify-center rounded-xl bg-gradient-to-br shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl flex-shrink-0",
                      category?.gradient || "from-blue-500 to-purple-500",
                      viewMode === "grid" ? "h-14 w-14" : "h-12 w-12"
                )}
              >
                    {ToolIcon ? (
                      <ToolIcon
                        className={cn(
                          "text-white",
                          viewMode === "grid" ? "h-6 w-6" : "h-5 w-5"
                        )}
                      />
                    ) : (
                      <div
                        className={cn(
                          "text-white",
                          viewMode === "grid" ? "h-6 w-6" : "h-5 w-5"
                        )}
                      />
                    )}
              </div>

              {/* Content */}
                  <div
                    className={cn(
                      "flex-1 min-w-0",
                      viewMode === "grid" ? "mt-4" : "flex-1"
                    )}
                  >
                    <h3
                      className={cn(
                        "font-semibold",
                        viewMode === "grid"
                          ? "text-base mb-1.5"
                          : "text-base truncate"
                      )}
                    >
                      {tool.name}
                    </h3>
                    <p
                      className={cn(
                        "text-muted-foreground",
                        viewMode === "grid"
                          ? "text-sm line-clamp-2"
                          : "text-sm truncate"
                      )}
                    >
                      {tool.description || "No description available"}
              </p>
        </div>

                  {/* Arrow indicator for list view */}
                  {viewMode === "list" && (
                    <ChevronRight className="h-5 w-5 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary flex-shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        ) : (
          /* Enhanced Empty State - Only show when not loading and no tools found */
          <Card className="border-2 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-12 text-center">
              <div className="mx-auto h-20 w-20 rounded-2xl bg-muted/50 flex items-center justify-center mb-6">
                <Filter className="h-10 w-10 text-muted-foreground" />
            </div>
              <h3 className="text-2xl font-bold mb-3">No tools found</h3>
              <p className="text-muted-foreground mb-6">
                We couldn't find any tools matching your search criteria. Try
                adjusting your filters or search terms.
            </p>
              <div className="flex items-center justify-center gap-3">
            <Button
              variant="outline"
                  className="rounded-full"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory(null);
                updateURL({ search: "", category: null });
              }}
            >
                  <X className="mr-2 h-4 w-4" />
              Clear all filters
            </Button>
                <Button asChild variant="default" className="rounded-full">
                  <Link href="/tools">Browse All Tools</Link>
                </Button>
          </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function ToolsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
            <p className="mt-4 text-muted-foreground">Loading tools...</p>
          </div>
        </div>
      }
    >
      <ToolsContent />
    </Suspense>
  );
}
