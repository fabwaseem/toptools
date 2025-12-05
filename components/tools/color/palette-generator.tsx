"use client";

import { useState, useCallback } from "react";
import { Palette, Copy, Check, RefreshCw, Lock, Unlock } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type HarmonyType =
  | "random"
  | "analogous"
  | "complementary"
  | "triadic"
  | "tetradic"
  | "monochromatic";

interface ColorSlot {
  hex: string;
  locked: boolean;
}

function hslToHex(h: number, s: number, l: number): string {
  h /= 360;
  s /= 100;
  l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return (
    "#" +
    [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function randomHSL(): { h: number; s: number; l: number } {
  return {
    h: Math.floor(Math.random() * 360),
    s: Math.floor(Math.random() * 40) + 50, // 50-90%
    l: Math.floor(Math.random() * 30) + 35, // 35-65%
  };
}

function generatePalette(
  harmony: HarmonyType,
  existing: ColorSlot[]
): string[] {
  const baseHSL = randomHSL();
  const colors: string[] = [];

  switch (harmony) {
    case "analogous":
      for (let i = 0; i < 5; i++) {
        const h = (baseHSL.h + i * 30 - 60) % 360;
        colors.push(
          hslToHex(h < 0 ? h + 360 : h, baseHSL.s, baseHSL.l - 10 + i * 5)
        );
      }
      break;

    case "complementary":
      colors.push(hslToHex(baseHSL.h, baseHSL.s, baseHSL.l));
      colors.push(hslToHex(baseHSL.h, baseHSL.s - 20, baseHSL.l + 15));
      colors.push(hslToHex((baseHSL.h + 180) % 360, baseHSL.s, baseHSL.l));
      colors.push(
        hslToHex((baseHSL.h + 180) % 360, baseHSL.s - 20, baseHSL.l + 15)
      );
      colors.push(hslToHex(baseHSL.h, baseHSL.s - 40, baseHSL.l + 25));
      break;

    case "triadic":
      colors.push(hslToHex(baseHSL.h, baseHSL.s, baseHSL.l));
      colors.push(hslToHex(baseHSL.h, baseHSL.s - 20, baseHSL.l + 15));
      colors.push(hslToHex((baseHSL.h + 120) % 360, baseHSL.s, baseHSL.l));
      colors.push(hslToHex((baseHSL.h + 240) % 360, baseHSL.s, baseHSL.l));
      colors.push(hslToHex(baseHSL.h, baseHSL.s - 40, baseHSL.l - 15));
      break;

    case "tetradic":
      colors.push(hslToHex(baseHSL.h, baseHSL.s, baseHSL.l));
      colors.push(hslToHex((baseHSL.h + 90) % 360, baseHSL.s, baseHSL.l));
      colors.push(hslToHex((baseHSL.h + 180) % 360, baseHSL.s, baseHSL.l));
      colors.push(hslToHex((baseHSL.h + 270) % 360, baseHSL.s, baseHSL.l));
      colors.push(hslToHex(baseHSL.h, baseHSL.s - 30, baseHSL.l + 20));
      break;

    case "monochromatic":
      for (let i = 0; i < 5; i++) {
        colors.push(
          hslToHex(baseHSL.h, baseHSL.s - i * 10, baseHSL.l - 20 + i * 10)
        );
      }
      break;

    default: // random
      for (let i = 0; i < 5; i++) {
        const hsl = randomHSL();
        colors.push(hslToHex(hsl.h, hsl.s, hsl.l));
      }
  }

  // Preserve locked colors
  return colors.map((color, idx) =>
    existing[idx]?.locked ? existing[idx].hex : color
  );
}

export function PaletteGenerator() {
  const [colors, setColors] = useState<ColorSlot[]>([
    { hex: "#6366F1", locked: false },
    { hex: "#EC4899", locked: false },
    { hex: "#10B981", locked: false },
    { hex: "#F59E0B", locked: false },
    { hex: "#3B82F6", locked: false },
  ]);
  const [harmony, setHarmony] = useState<HarmonyType>("random");
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  const generateNewPalette = useCallback(() => {
    const newColors = generatePalette(harmony, colors);
    setColors(
      newColors.map((hex, idx) => ({
        hex,
        locked: colors[idx]?.locked || false,
      }))
    );
  }, [harmony, colors]);

  const toggleLock = (index: number) => {
    setColors((prev) =>
      prev.map((c, i) => (i === index ? { ...c, locked: !c.locked } : c))
    );
  };

  const copyColor = async (hex: string) => {
    await navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    toast.success("Color copied");
    setTimeout(() => setCopiedColor(null), 2000);
  };

  const copyAllColors = async () => {
    const text = colors.map((c) => c.hex).join(", ");
    await navigator.clipboard.writeText(text);
    toast.success("All colors copied");
  };

  const exportCSS = async () => {
    const css = colors
      .map((c, i) => `--color-${i + 1}: ${c.hex};`)
      .join("\n  ");
    await navigator.clipboard.writeText(`:root {\n  ${css}\n}`);
    toast.success("CSS variables copied");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="flex-1 w-full sm:w-auto">
                  <Label className="mb-2 block">Color Harmony</Label>
                  <Select
                    value={harmony}
                    onValueChange={(v) => setHarmony(v as HarmonyType)}
                  >
                    <SelectTrigger className="w-full sm:w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="random">Random</SelectItem>
                      <SelectItem value="analogous">Analogous</SelectItem>
                      <SelectItem value="complementary">
                        Complementary
                      </SelectItem>
                      <SelectItem value="triadic">Triadic</SelectItem>
                      <SelectItem value="tetradic">
                        Tetradic (Square)
                      </SelectItem>
                      <SelectItem value="monochromatic">
                        Monochromatic
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button onClick={generateNewPalette}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Generate
                  </Button>
                  <Button variant="outline" onClick={copyAllColors}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy All
                  </Button>
                  <Button variant="outline" onClick={exportCSS}>
                    Export CSS
                  </Button>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Press{" "}
                <kbd className="px-2 py-0.5 bg-muted rounded text-xs">
                  Space
                </kbd>{" "}
                to generate or click the lock icon to keep colors
              </p>
            </CardContent>
          </Card>

          {/* Palette */}
          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-5 h-64">
                {colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="relative group cursor-pointer transition-transform hover:scale-105 hover:z-10 first:rounded-l-lg last:rounded-r-lg"
                    style={{ backgroundColor: color.hex }}
                    onClick={() => copyColor(color.hex)}
                  >
                    {/* Lock Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLock(idx);
                      }}
                      className="absolute top-2 right-2 p-2 rounded-full bg-white/20 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {color.locked ? (
                        <Lock className="h-4 w-4 text-white" />
                      ) : (
                        <Unlock className="h-4 w-4 text-white" />
                      )}
                    </button>

                    {/* Color Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white font-mono text-sm text-center">
                        {color.hex}
                      </p>
                    </div>

                    {/* Copy Indicator */}
                    {copiedColor === color.hex && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Check className="h-8 w-8 text-white" />
                      </div>
                    )}

                    {/* Locked Indicator */}
                    {color.locked && (
                      <div className="absolute top-2 left-2">
                        <Lock className="h-4 w-4 text-white/70" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Color Details */}
          <div className="grid gap-4 sm:grid-cols-5">
            {colors.map((color, idx) => (
              <Card
                key={idx}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => copyColor(color.hex)}
              >
                <CardContent className="p-4 text-center">
                  <div
                    className="w-full h-12 rounded-lg mb-2"
                    style={{ backgroundColor: color.hex }}
                  />
                  <p className="font-mono text-sm">{color.hex}</p>
                  {color.locked && (
                    <Lock className="h-3 w-3 mx-auto mt-1 text-muted-foreground" />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Harmony Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">About Color Harmonies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium">Analogous</p>
                  <p className="text-muted-foreground text-xs">
                    Colors next to each other on the color wheel
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium">Complementary</p>
                  <p className="text-muted-foreground text-xs">
                    Colors opposite each other on the color wheel
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium">Triadic</p>
                  <p className="text-muted-foreground text-xs">
                    Three colors evenly spaced (120°) on the wheel
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium">Tetradic</p>
                  <p className="text-muted-foreground text-xs">
                    Four colors forming a square on the wheel
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium">Monochromatic</p>
                  <p className="text-muted-foreground text-xs">
                    Different shades of a single color
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium">Random</p>
                  <p className="text-muted-foreground text-xs">
                    Randomly generated vibrant colors
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
