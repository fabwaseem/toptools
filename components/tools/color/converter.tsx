"use client";

import { useState, useCallback } from "react";
import { RefreshCw, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ColorValues {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  cmyk: { c: number; m: number; y: number; k: number };
}

// Conversion functions
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl(
  r: number,
  g: number,
  b: number
): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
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
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToRgb(
  h: number,
  s: number,
  l: number
): { r: number; g: number; b: number } {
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
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

function rgbToCmyk(
  r: number,
  g: number,
  b: number
): { c: number; m: number; y: number; k: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - r - k) / (1 - k)) * 100),
    m: Math.round(((1 - g - k) / (1 - k)) * 100),
    y: Math.round(((1 - b - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

function cmykToRgb(
  c: number,
  m: number,
  y: number,
  k: number
): { r: number; g: number; b: number } {
  c /= 100;
  m /= 100;
  y /= 100;
  k /= 100;
  return {
    r: Math.round(255 * (1 - c) * (1 - k)),
    g: Math.round(255 * (1 - m) * (1 - k)),
    b: Math.round(255 * (1 - y) * (1 - k)),
  };
}

export function ColorConverter() {
  const [colors, setColors] = useState<ColorValues>({
    hex: "#6366F1",
    rgb: { r: 99, g: 102, b: 241 },
    hsl: { h: 239, s: 84, l: 67 },
    cmyk: { c: 59, m: 58, y: 0, k: 5 },
  });
  const [copied, setCopied] = useState<string | null>(null);

  const updateFromHex = useCallback((hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
    setColors({ hex: hex.toUpperCase(), rgb, hsl, cmyk });
  }, []);

  const updateFromRgb = useCallback((r: number, g: number, b: number) => {
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    const hex = rgbToHex(r, g, b);
    const hsl = rgbToHsl(r, g, b);
    const cmyk = rgbToCmyk(r, g, b);
    setColors({ hex, rgb: { r, g, b }, hsl, cmyk });
  }, []);

  const updateFromHsl = useCallback((h: number, s: number, l: number) => {
    h = Math.max(0, Math.min(360, h));
    s = Math.max(0, Math.min(100, s));
    l = Math.max(0, Math.min(100, l));
    const rgb = hslToRgb(h, s, l);
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
    setColors({ hex, rgb, hsl: { h, s, l }, cmyk });
  }, []);

  const updateFromCmyk = useCallback(
    (c: number, m: number, y: number, k: number) => {
      c = Math.max(0, Math.min(100, c));
      m = Math.max(0, Math.min(100, m));
      y = Math.max(0, Math.min(100, y));
      k = Math.max(0, Math.min(100, k));
      const rgb = cmykToRgb(c, m, y, k);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      setColors({ hex, rgb, hsl, cmyk: { c, m, y, k } });
    },
    []
  );

  const copyValue = async (value: string, type: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(type);
    toast.success("Copied!");
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Color Preview */}
          <Card>
            <CardContent className="p-6">
              <div
                className="h-32 rounded-xl shadow-inner transition-colors"
                style={{ backgroundColor: colors.hex }}
              />
            </CardContent>
          </Card>

          {/* HEX */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">HEX</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={colors.hex}
                  onChange={(e) => updateFromHex(e.target.value)}
                  className="h-10 w-16 rounded border cursor-pointer"
                />
                <Input
                  value={colors.hex}
                  onChange={(e) => updateFromHex(e.target.value)}
                  className="font-mono flex-1"
                  placeholder="#000000"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => copyValue(colors.hex, "hex")}
                >
                  {copied === "hex" ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* RGB */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">RGB</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyValue(
                      `rgb(${colors.rgb.r}, ${colors.rgb.g}, ${colors.rgb.b})`,
                      "rgb"
                    )
                  }
                >
                  {copied === "rgb" ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Red (0-255)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={255}
                    value={colors.rgb.r}
                    onChange={(e) =>
                      updateFromRgb(
                        parseInt(e.target.value) || 0,
                        colors.rgb.g,
                        colors.rgb.b
                      )
                    }
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Green (0-255)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={255}
                    value={colors.rgb.g}
                    onChange={(e) =>
                      updateFromRgb(
                        colors.rgb.r,
                        parseInt(e.target.value) || 0,
                        colors.rgb.b
                      )
                    }
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Blue (0-255)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={255}
                    value={colors.rgb.b}
                    onChange={(e) =>
                      updateFromRgb(
                        colors.rgb.r,
                        colors.rgb.g,
                        parseInt(e.target.value) || 0
                      )
                    }
                    className="font-mono"
                  />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-3 font-mono">
                rgb({colors.rgb.r}, {colors.rgb.g}, {colors.rgb.b})
              </p>
            </CardContent>
          </Card>

          {/* HSL */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">HSL</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyValue(
                      `hsl(${colors.hsl.h}, ${colors.hsl.s}%, ${colors.hsl.l}%)`,
                      "hsl"
                    )
                  }
                >
                  {copied === "hsl" ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Hue (0-360)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={360}
                    value={colors.hsl.h}
                    onChange={(e) =>
                      updateFromHsl(
                        parseInt(e.target.value) || 0,
                        colors.hsl.s,
                        colors.hsl.l
                      )
                    }
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Saturation (0-100)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={colors.hsl.s}
                    onChange={(e) =>
                      updateFromHsl(
                        colors.hsl.h,
                        parseInt(e.target.value) || 0,
                        colors.hsl.l
                      )
                    }
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Lightness (0-100)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={colors.hsl.l}
                    onChange={(e) =>
                      updateFromHsl(
                        colors.hsl.h,
                        colors.hsl.s,
                        parseInt(e.target.value) || 0
                      )
                    }
                    className="font-mono"
                  />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-3 font-mono">
                hsl({colors.hsl.h}, {colors.hsl.s}%, {colors.hsl.l}%)
              </p>
            </CardContent>
          </Card>

          {/* CMYK */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">CMYK</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyValue(
                      `cmyk(${colors.cmyk.c}%, ${colors.cmyk.m}%, ${colors.cmyk.y}%, ${colors.cmyk.k}%)`,
                      "cmyk"
                    )
                  }
                >
                  {copied === "cmyk" ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-3">
                <div className="space-y-2">
                  <Label>Cyan</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={colors.cmyk.c}
                    onChange={(e) =>
                      updateFromCmyk(
                        parseInt(e.target.value) || 0,
                        colors.cmyk.m,
                        colors.cmyk.y,
                        colors.cmyk.k
                      )
                    }
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Magenta</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={colors.cmyk.m}
                    onChange={(e) =>
                      updateFromCmyk(
                        colors.cmyk.c,
                        parseInt(e.target.value) || 0,
                        colors.cmyk.y,
                        colors.cmyk.k
                      )
                    }
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Yellow</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={colors.cmyk.y}
                    onChange={(e) =>
                      updateFromCmyk(
                        colors.cmyk.c,
                        colors.cmyk.m,
                        parseInt(e.target.value) || 0,
                        colors.cmyk.k
                      )
                    }
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Black</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={colors.cmyk.k}
                    onChange={(e) =>
                      updateFromCmyk(
                        colors.cmyk.c,
                        colors.cmyk.m,
                        colors.cmyk.y,
                        parseInt(e.target.value) || 0
                      )
                    }
                    className="font-mono"
                  />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-3 font-mono">
                cmyk({colors.cmyk.c}%, {colors.cmyk.m}%, {colors.cmyk.y}%,{" "}
                {colors.cmyk.k}%)
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
