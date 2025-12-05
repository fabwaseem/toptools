"use client";

import { useState } from "react";
import { Palette, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const tailwindColors: Record<string, Record<string, string>> = {
  slate: { 50: "#f8fafc", 100: "#f1f5f9", 200: "#e2e8f0", 300: "#cbd5e1", 400: "#94a3b8", 500: "#64748b", 600: "#475569", 700: "#334155", 800: "#1e293b", 900: "#0f172a" },
  gray: { 50: "#f9fafb", 100: "#f3f4f6", 200: "#e5e7eb", 300: "#d1d5db", 400: "#9ca3af", 500: "#6b7280", 600: "#4b5563", 700: "#374151", 800: "#1f2937", 900: "#111827" },
  zinc: { 50: "#fafafa", 100: "#f4f4f5", 200: "#e4e4e7", 300: "#d4d4d8", 400: "#a1a1aa", 500: "#71717a", 600: "#52525b", 700: "#3f3f46", 800: "#27272a", 900: "#18181b" },
  red: { 50: "#fef2f2", 100: "#fee2e2", 200: "#fecaca", 300: "#fca5a5", 400: "#f87171", 500: "#ef4444", 600: "#dc2626", 700: "#b91c1c", 800: "#991b1b", 900: "#7f1d1d" },
  blue: { 50: "#eff6ff", 100: "#dbeafe", 200: "#bfdbfe", 300: "#93c5fd", 400: "#60a5fa", 500: "#3b82f6", 600: "#2563eb", 700: "#1d4ed8", 800: "#1e40af", 900: "#1e3a8a" },
};

export function TailwindColorFinder() {
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const copyColor = async (colorName: string, hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(colorName);
      toast.success(`Copied ${hex}`);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const filteredColors = Object.entries(tailwindColors).filter(([name]) =>
    name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Palette className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Tailwind Colors</h1>
            </div>
            <p className="text-muted-foreground mt-2">Find and copy Tailwind CSS colors</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Search Colors</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search color name..."
              />
            </CardContent>
          </Card>

          {filteredColors.map(([colorName, shades]) => (
            <Card key={colorName}>
              <CardHeader>
                <CardTitle className="capitalize">{colorName}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {Object.entries(shades).map(([shade, hex]) => {
                    const colorKey = `${colorName}-${shade}`;
                    return (
                      <div
                        key={shade}
                        className="aspect-square rounded border cursor-pointer hover:scale-110 transition-transform relative group"
                        style={{ backgroundColor: hex }}
                        onClick={() => copyColor(colorKey, hex)}
                      >
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/50 rounded">
                          {copied === colorKey ? (
                            <Check className="h-4 w-4 text-white" />
                          ) : (
                            <Copy className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 text-center">
                          {shade}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
