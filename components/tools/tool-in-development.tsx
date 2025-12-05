"use client";

import Link from "next/link";
import {
  ArrowRight,
  Wrench,
  Clock,
  Sparkles,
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

interface ToolInDevelopmentProps {
  toolName?: string;
  description?: string;
  features?: string[];
}

export function ToolInDevelopment({
  toolName = "This Tool",
  description = "We're working on integrating advanced technology to bring you this feature.",
  features,
}: ToolInDevelopmentProps) {
  const defaultFeatures = [
    "AI-powered processing",
    "High-quality output",
    "Fast and efficient",
    "Multiple format support",
    "Easy to use interface",
  ];

  const displayFeatures = features || defaultFeatures;

  return (
    <div className="relative min-h-screen">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-yellow-500/15 via-amber-500/10 to-transparent rounded-full blur-3xl animate-pulse"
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
              <Wrench className="mr-1.5 h-3 w-3" />
              In Development
            </Badge>

            {/* Title */}
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              <span className="block">{toolName} Is Coming Soon</span>
              <span className="block mt-2 bg-gradient-to-r from-amber-400 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                We're Building Something Great
              </span>
            </h1>

            {/* Description */}
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl max-w-2xl mx-auto leading-relaxed">
              {description} Check back soon for updates, or explore our other
              available tools in the meantime.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                asChild
                size="lg"
                className="h-12 px-8 rounded-full text-base font-semibold group"
              >
                <Link href="/tools">
                  Browse Other Tools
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

        {/* Features Card */}
        <section className="max-w-4xl mx-auto mb-16">
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                What to Expect
              </CardTitle>
              <CardDescription>
                Features we're working on for this tool
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {displayFeatures.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-sm text-muted-foreground"
                  >
                    <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Popular Tools Section */}
        <PopularToolsList limit={8} />
      </div>
    </div>
  );
}

