import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  FileQuestion,
  Search,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PopularToolsList } from "@/components/tools/popular-tools-list";

export default function ToolNotFound() {
  return (
    <div className="relative min-h-screen">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-transparent rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-violet-500/15 via-purple-500/10 to-transparent rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <section className="relative pt-20 pb-16 sm:pt-32 sm:pb-24">
          <div className="text-center max-w-3xl mx-auto">
            {/* Badge */}
            <Badge
              variant="outline"
              className="mb-6 rounded-full px-4 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
            >
              <Search className="mr-1.5 h-3 w-3" />
              Tool Not Found
            </Badge>

            {/* Title */}
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              <span className="block">Tool Not Found</span>
              <span className="block mt-2 bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
                Let's Find Something Else
              </span>
            </h1>

            {/* Description */}
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl max-w-2xl mx-auto leading-relaxed">
              The tool you're looking for doesn't exist or hasn't been
              implemented yet. This tool may be under development or the URL
              might be incorrect.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                asChild
                size="lg"
                className="h-12 px-8 rounded-full text-base font-semibold group"
              >
                <Link href="/tools">
                  Browse All Tools
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 px-8 rounded-full text-base font-semibold border-2"
              >
                <Link href="/">Go Home</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Popular Tools Section */}
        <PopularToolsList limit={8} />
      </div>
    </div>
  );
}
