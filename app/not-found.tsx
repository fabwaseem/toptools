"use client";

import Link from "next/link";
import { Home, Search, ArrowLeft, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-violet-500/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-r from-pink-500/5 via-purple-500/5 to-cyan-500/5 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          {/* 404 Number with Gradient */}
          <div className="mb-8">
            <h1 className="text-9xl sm:text-[12rem] font-bold gradient-text-cyan leading-none tracking-tight">
              404
            </h1>
          </div>

          {/* Icon */}
          <div className="mb-6 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-full blur-2xl animate-pulse" />
              <Card className="relative bg-card/50 backdrop-blur-sm border-2 border-primary/20 shadow-2xl">
                <CardContent className="p-6">
                  <WifiOff className="h-16 w-16 text-primary mx-auto" />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Page Not Found
          </h2>

          {/* Description */}
          <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-md mx-auto">
            Oops! The page you're looking for seems to have wandered off into
            the digital void. Let's get you back on track.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Link href="/" className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                Go Home
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto border-2 hover:bg-accent/50"
            >
              <Link href="/tools" className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Browse Tools
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Go Back
            </Button>
          </div>

          {/* Popular Tools Quick Links */}
          <Card className="bg-card/50 backdrop-blur-sm border-2 border-border/50 shadow-xl">
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">
                Popular Tools
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { name: "Image Compressor", href: "/tools/image/compressor" },
                  { name: "PDF Merger", href: "/tools/pdf/merger" },
                  { name: "QR Generator", href: "/tools/qrcode/generator" },
                  { name: "Color Picker", href: "/tools/color/picker" },
                ].map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group relative p-3 rounded-xl border border-border/50 hover:border-primary/50 bg-background/50 hover:bg-accent/30 transition-all duration-300 hover:scale-105"
                  >
                    <span className="text-sm font-medium group-hover:text-primary transition-colors">
                      {tool.name}
                    </span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Floating Elements Animation */}
      <div className="absolute top-20 left-10 w-2 h-2 bg-cyan-500/30 rounded-full animate-float" />
      <div className="absolute top-40 right-20 w-3 h-3 bg-purple-500/30 rounded-full animate-float delay-500" />
      <div className="absolute bottom-32 left-20 w-2 h-2 bg-pink-500/30 rounded-full animate-float delay-1000" />
      <div className="absolute bottom-20 right-10 w-3 h-3 bg-cyan-500/30 rounded-full animate-float delay-1500" />
    </div>
  );
}
