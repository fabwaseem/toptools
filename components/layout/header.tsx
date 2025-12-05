"use client";

import { ArrowRight, Menu, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

import { UserButton } from "@/components/auth/user-button";
import { ModeToggle } from "@/components/common/mode-toggle";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { usePopularCategories, useTools } from "@/hooks/use-tools";
import { getIconByName } from "@/lib/icon-utils";

export function Header() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const { data: popularCategories = [] } = usePopularCategories(3);
  const { data: allTools = [] } = useTools();

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "border-b bg-background/95 backdrop-blur-xl shadow-sm"
          : "bg-background/80 backdrop-blur-sm"
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 shadow-lg shadow-cyan-500/20 transition-all duration-300 group-hover:shadow-cyan-500/40 group-hover:scale-105">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Top<span className="text-primary">Tools</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList className="gap-1">
            {popularCategories.map((category) => {
              // Filter tools by category slug
              const categoryTools = allTools.filter((tool) =>
                tool.categories?.some((cat) => cat.slug === category.slug)
              );
              const CategoryIcon = category.icon
                ? getIconByName(category.icon)
                : null;

              return (
                <NavigationMenuItem key={category.id || category.slug}>
                <NavigationMenuTrigger className="bg-transparent h-9 px-3 text-sm font-medium">
                    {CategoryIcon && (
                      <CategoryIcon className="mr-1.5 h-4 w-4 opacity-70" />
                    )}
                  {category.name}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-[420px] p-3">
                    {/* Category header */}
                    <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        {category.name}
                      </span>
                      <Link
                          href={`/tools?category=${category.slug}`}
                        className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
                      >
                        View all
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                    {/* Tools list */}
                    <div className="grid grid-cols-2 gap-1">
                        {categoryTools.slice(0, 6).map((tool) => {
                          const categorySlug =
                            tool.categories?.[0]?.slug || "other";
                          const toolHref = `/tools/${categorySlug}/${tool.slug}`;
                          const ToolIcon = tool.icon
                            ? getIconByName(tool.icon)
                            : null;

                          return (
                            <NavigationMenuLink
                              key={tool.slug || tool.id}
                              asChild
                            >
                          <Link
                                href={toolHref}
                            className={cn(
                              "group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all hover:bg-accent",
                                  pathname === toolHref && "bg-accent"
                            )}
                          >
                            <div
                              className={cn(
                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br transition-transform group-hover:scale-105",
                                    category.gradient ||
                                      "from-blue-500 to-purple-500"
                              )}
                            >
                                  {ToolIcon ? (
                                    <ToolIcon className="h-4 w-4 text-white" />
                                  ) : (
                                    <div className="h-4 w-4 text-white" />
                                  )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-medium">
                                  {tool.name}
                                </span>
                              </div>
                            </div>
                          </Link>
                        </NavigationMenuLink>
                          );
                        })}
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              );
            })}
            <NavigationMenuItem>
              <NavigationMenuLink
                asChild
                className={cn(
                  navigationMenuTriggerStyle(),
                  "bg-transparent h-9 px-3"
                )}
              >
                <Link href="/tools">All Tools</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <UserButton />
          </div>
          <ModeToggle />

          {/* Mobile menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-[350px] p-0">
              <SheetHeader className="p-5 pb-4 border-b">
                <SheetTitle className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600">
                    <Zap className="h-4 w-4 text-white" />
                  </div>
                  TopTools
                </SheetTitle>
              </SheetHeader>
              <div className="p-4 overflow-auto max-h-[calc(100vh-100px)]">
                <Accordion type="single" collapsible className="w-full">
                  {popularCategories.map((category) => {
                    // Filter tools by category slug
                    const categoryTools = allTools.filter((tool) =>
                      tool.categories?.some((cat) => cat.slug === category.slug)
                    );
                    const CategoryIcon = category.icon
                      ? getIconByName(category.icon)
                      : null;

                    return (
                    <AccordionItem
                        key={category.id || category.slug}
                        value={category.slug}
                      className="border-b-0"
                    >
                      <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
                        <span className="flex items-center gap-2.5">
                            {CategoryIcon && (
                              <CategoryIcon className="h-4 w-4 opacity-70" />
                            )}
                          {category.name}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="flex flex-col gap-0.5 pl-6">
                            {categoryTools.slice(0, 6).map((tool) => {
                              const categorySlug =
                                tool.categories?.[0]?.slug || "other";
                              const toolHref = `/tools/${categorySlug}/${tool.slug}`;

                              return (
                            <Link
                                  key={tool.slug || tool.id}
                                  href={toolHref}
                              onClick={() => setIsOpen(false)}
                              className={cn(
                                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent",
                                    pathname === toolHref && "bg-accent"
                              )}
                            >
                              <span className="flex-1">{tool.name}</span>
                            </Link>
                              );
                            })}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                    );
                  })}
                </Accordion>
                <Link
                  href="/tools"
                  onClick={() => setIsOpen(false)}
                  className="mt-3 flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
                >
                  All Tools
                  <ArrowRight className="h-4 w-4 opacity-50" />
                </Link>
                <div className="mt-4 pt-4 border-t sm:hidden">
                  <UserButton />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
