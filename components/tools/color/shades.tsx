"use client";

import { useState, useMemo } from "react";
import { Sun, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

function hexToHsl(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [0, 0, 0];

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

interface ColorShade {
  hex: string;
  hsl: string;
  name: string;
  lightness: number;
}

export function ColorShades() {
  const [baseColor, setBaseColor] = useState("#3B82F6");
  const [shadeCount, setShadeCount] = useState(10);
  const [copied, setCopied] = useState<string | null>(null);

  const shades = useMemo((): ColorShade[] => {
    const [h, s] = hexToHsl(baseColor);
    const result: ColorShade[] = [];
    const step = 100 / (shadeCount + 1);

    for (let i = shadeCount; i >= 1; i--) {
      const lightness = Math.round(step * i);
      const hex = hslToHex(h, s, lightness);
      result.push({
        hex,
        hsl: `hsl(${h}, ${s}%, ${lightness}%)`,
        name: `${(shadeCount - i + 1) * 100}`,
        lightness,
      });
    }

    return result;
  }, [baseColor, shadeCount]);

  const tints = useMemo((): ColorShade[] => {
    const [h, s] = hexToHsl(baseColor);
    return shades.filter((shade) => shade.lightness > 50);
  }, [baseColor, shades]);

  const shadesOnly = useMemo((): ColorShade[] => {
    return shades.filter((shade) => shade.lightness <= 50);
  }, [shades]);

  const copyColor = async (value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(value);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAllAsCSS = async () => {
    const css = shades
      .map((shade) => `--color-${shade.name}: ${shade.hex};`)
      .join("\n");
    await navigator.clipboard.writeText(css);
    toast.success("CSS variables copied");
  };

  const copyAllAsTailwind = async () => {
    const config = shades.reduce((acc, shade) => {
      acc[shade.name] = shade.hex;
      return acc;
    }, {} as Record<string, string>);
    await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    toast.success("Tailwind config copied");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Label htmlFor="color">Base Color</Label>
                  <div className="flex gap-2 mt-1">
                    <div
                      className="w-12 h-10 rounded border cursor-pointer"
                      style={{ backgroundColor: baseColor }}
                      onClick={() =>
                        document.getElementById("colorInput")?.click()
                      }
                    />
                    <input
                      id="colorInput"
                      type="color"
                      value={baseColor}
                      onChange={(e) => setBaseColor(e.target.value)}
                      className="sr-only"
                    />
                    <Input
                      id="color"
                      value={baseColor}
                      onChange={(e) => setBaseColor(e.target.value)}
                      placeholder="#3B82F6"
                      className="flex-1 font-mono"
                    />
                  </div>
                </div>
                <div>
                  <Label>Number of Shades: {shadeCount}</Label>
                  <Slider
                    value={[shadeCount]}
                    onValueChange={(v) => setShadeCount(v[0])}
                    min={5}
                    max={20}
                    step={1}
                    className="mt-3"
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button variant="outline" onClick={copyAllAsCSS}>
                  Copy as CSS Variables
                </Button>
                <Button variant="outline" onClick={copyAllAsTailwind}>
                  Copy as Tailwind Config
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Full Palette */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Full Palette</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex rounded-lg overflow-hidden">
                {shades.map((shade) => (
                  <div
                    key={shade.name}
                    className="flex-1 h-24 cursor-pointer group relative"
                    style={{ backgroundColor: shade.hex }}
                    onClick={() => copyColor(shade.hex)}
                  >
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/20 transition-opacity">
                      {copied === shade.hex ? (
                        <Check className="h-5 w-5 text-white" />
                      ) : (
                        <Copy className="h-5 w-5 text-white" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Detailed List */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Color Values</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2">
                {shades.map((shade) => (
                  <div
                    key={shade.name}
                    className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/50"
                  >
                    <div
                      className="w-12 h-12 rounded-lg border shrink-0"
                      style={{ backgroundColor: shade.hex }}
                    />
                    <div className="flex-1 grid gap-1 sm:grid-cols-3">
                      <div>
                        <span className="text-xs text-muted-foreground">
                          Name
                        </span>
                        <p className="font-medium">{shade.name}</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground">
                          HEX
                        </span>
                        <p className="font-mono text-sm">{shade.hex}</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground">
                          HSL
                        </span>
                        <p className="font-mono text-sm">{shade.hsl}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyColor(shade.hex)}
                    >
                      {copied === shade.hex ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
