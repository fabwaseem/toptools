"use client";

import Link from "next/link";
import { Github, Twitter, Zap, Heart, Globe } from "lucide-react";
import { usePopularCategories, useTools } from "@/hooks/use-tools";
import { getIconByName } from "@/lib/icon-utils";

const resources = [
  { name: "All Tools", href: "/tools" },
  { name: "Privacy Policy", href: "/privacy" },
  { name: "Terms of Service", href: "/terms" },
  { name: "Contact", href: "/contact" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { data: popularCategories = [] } = usePopularCategories(4);
  const { data: allTools = [] } = useTools();

  return (
    <footer className="relative border-t bg-muted/30 overflow-hidden">
      <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-6">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 shadow-lg shadow-cyan-500/20 transition-all duration-300 group-hover:shadow-cyan-500/40">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Top<span className="gradient-text-cyan">Tools</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground leading-relaxed">
              Free online tools that run entirely in your browser. Fast,
              private, and no signup required. Compress images, edit PDFs,
              transform text, and more.
            </p>

            {/* Features badges */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-600 dark:text-cyan-400">
                <Globe className="h-3 w-3" />
                Free Forever
              </span>
            </div>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              <Link
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-card border text-muted-foreground transition-all hover:border-primary/50 hover:text-foreground hover:shadow-lg"
              >
                <Github className="h-4 w-4" />
              </Link>
              <Link
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-card border text-muted-foreground transition-all hover:border-primary/50 hover:text-foreground hover:shadow-lg"
              >
                <Twitter className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Tool Categories */}
          {popularCategories.map((category) => {
            // Filter tools by category slug
            const categoryTools = allTools.filter((tool) =>
              tool.categories?.some((cat) => cat.slug === category.slug)
            );
            const CategoryIcon = category.icon
              ? getIconByName(category.icon)
              : null;

            return (
              <div key={category.id || category.slug}>
              <h3 className="text-sm font-semibold flex items-center gap-2">
                  {CategoryIcon ? (
                    <CategoryIcon className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <div className="h-4 w-4" />
                  )}
                {category.name}
              </h3>
              <ul className="mt-4 space-y-2.5">
                  {categoryTools.slice(0, 5).map((tool) => {
                    const categorySlug = tool.categories?.[0]?.slug || "other";
                    const toolHref = `/tools/${categorySlug}/${tool.slug}`;

                    return (
                      <li key={tool.slug || tool.id}>
                    <Link
                          href={toolHref}
                      className="group text-sm text-muted-foreground transition-colors hover:text-foreground flex items-center gap-1.5"
                    >
                      <span className="h-1 w-1 rounded-full bg-muted-foreground/50 group-hover:bg-primary transition-colors" />
                      {tool.name}
                    </Link>
                  </li>
                    );
                  })}
              </ul>
            </div>
            );
          })}
        </div>

        {/* Bottom section */}
        <div className="mt-16 pt-8 border-t flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © {currentYear} TopTools. Built for the community.
          </p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            Made with{" "}
            <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500 animate-pulse" />{" "}
            using Next.js & Tailwind
          </p>
        </div>
      </div>
    </footer>
  );
}
