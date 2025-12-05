"use client";

import { useState, useCallback, useEffect } from "react";
import { Pipette, Copy, Check, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface ColorFormat {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  hsv: { h: number; s: number; v: number };
}

interface SavedColor {
  hex: string;
  name?: string;
}

// Color conversion utilities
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
    "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")
  ).toUpperCase();
}

function rgbToHsl(
  r: number,
  g: number,
  b: number
): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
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

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function rgbToHsv(
  r: number,
  g: number,
  b: number
): { h: number; s: number; v: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  const v = max;
  const d = max - min;
  const s = max === 0 ? 0 : d / max;

  if (max !== min) {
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
    v: Math.round(v * 100),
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

export function ColorPicker() {
  const [color, setColor] = useState<ColorFormat>({
    hex: "#6366F1",
    rgb: { r: 99, g: 102, b: 241 },
    hsl: { h: 239, s: 84, l: 67 },
    hsv: { h: 239, s: 59, v: 95 },
  });
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const [savedColors, setSavedColors] = useState<SavedColor[]>([]);

  // Load saved colors from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("savedColors");
    if (saved) {
      setSavedColors(JSON.parse(saved));
    }
  }, []);

  // Save colors to localStorage
  useEffect(() => {
    localStorage.setItem("savedColors", JSON.stringify(savedColors));
  }, [savedColors]);

  const updateColor = useCallback((hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return;

    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);

    setColor({
      hex: hex.toUpperCase(),
      rgb,
      hsl,
      hsv,
    });
  }, []);

  const updateFromRgb = useCallback(
    (r: number, g: number, b: number) => {
      r = Math.max(0, Math.min(255, r));
      g = Math.max(0, Math.min(255, g));
      b = Math.max(0, Math.min(255, b));
      const hex = rgbToHex(r, g, b);
      updateColor(hex);
    },
    [updateColor]
  );

  const updateFromHsl = useCallback((h: number, s: number, l: number) => {
    h = Math.max(0, Math.min(360, h));
    s = Math.max(0, Math.min(100, s));
    l = Math.max(0, Math.min(100, l));
    const rgb = hslToRgb(h, s, l);
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);

    setColor({
      hex,
      rgb,
      hsl: { h, s, l },
      hsv,
    });
  }, []);

  const copyToClipboard = async (format: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedFormat(format);
    toast.success(`${format} copied to clipboard`);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  const saveColor = () => {
    if (savedColors.some((c) => c.hex === color.hex)) {
      toast.error("Color already saved");
      return;
    }
    setSavedColors([...savedColors, { hex: color.hex }]);
    toast.success("Color saved");
  };

  const removeColor = (hex: string) => {
    setSavedColors(savedColors.filter((c) => c.hex !== hex));
    toast.success("Color removed");
  };

  const formatValues = {
    HEX: color.hex,
    RGB: `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`,
    "RGB %": `rgb(${Math.round((color.rgb.r / 255) * 100)}%, ${Math.round(
      (color.rgb.g / 255) * 100
    )}%, ${Math.round((color.rgb.b / 255) * 100)}%)`,
    HSL: `hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)`,
    HSV: `hsv(${color.hsv.h}, ${color.hsv.s}%, ${color.hsv.v}%)`,
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Color Picker */}
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  {/* Color Preview */}
                  <div
                    className="h-48 rounded-xl shadow-inner mb-6 transition-colors"
                    style={{ backgroundColor: color.hex }}
                  />

                  {/* Native Color Picker */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Pick a Color</Label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={color.hex}
                          onChange={(e) => updateColor(e.target.value)}
                          className="h-12 w-20 rounded border cursor-pointer"
                        />
                        <Input
                          value={color.hex}
                          onChange={(e) => updateColor(e.target.value)}
                          placeholder="#000000"
                          className="font-mono flex-1"
                        />
                        <Button
                          onClick={saveColor}
                          variant="outline"
                          size="icon"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* RGB Sliders */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">RGB Values</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(["r", "g", "b"] as const).map((channel) => (
                    <div key={channel} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="uppercase">{channel}</Label>
                        <Input
                          type="number"
                          min={0}
                          max={255}
                          value={color.rgb[channel]}
                          onChange={(e) => {
                            const value = parseInt(e.target.value) || 0;
                            const newRgb = { ...color.rgb, [channel]: value };
                            updateFromRgb(newRgb.r, newRgb.g, newRgb.b);
                          }}
                          className="w-20 font-mono text-center"
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={255}
                        value={color.rgb[channel]}
                        onChange={(e) => {
                          const value = parseInt(e.target.value);
                          const newRgb = { ...color.rgb, [channel]: value };
                          updateFromRgb(newRgb.r, newRgb.g, newRgb.b);
                        }}
                        className="w-full accent-primary"
                        style={{
                          background: `linear-gradient(to right,
                            ${
                              channel === "r"
                                ? `rgb(0,${color.rgb.g},${color.rgb.b})`
                                : channel === "g"
                                ? `rgb(${color.rgb.r},0,${color.rgb.b})`
                                : `rgb(${color.rgb.r},${color.rgb.g},0)`
                            },
                            ${
                              channel === "r"
                                ? `rgb(255,${color.rgb.g},${color.rgb.b})`
                                : channel === "g"
                                ? `rgb(${color.rgb.r},255,${color.rgb.b})`
                                : `rgb(${color.rgb.r},${color.rgb.g},255)`
                            }
                          )`,
                        }}
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* HSL Sliders */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">HSL Values</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Hue</Label>
                      <Input
                        type="number"
                        min={0}
                        max={360}
                        value={color.hsl.h}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0;
                          updateFromHsl(value, color.hsl.s, color.hsl.l);
                        }}
                        className="w-20 font-mono text-center"
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={color.hsl.h}
                      onChange={(e) => {
                        updateFromHsl(
                          parseInt(e.target.value),
                          color.hsl.s,
                          color.hsl.l
                        );
                      }}
                      className="w-full"
                      style={{
                        background:
                          "linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))",
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Saturation</Label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={color.hsl.s}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0;
                          updateFromHsl(color.hsl.h, value, color.hsl.l);
                        }}
                        className="w-20 font-mono text-center"
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={color.hsl.s}
                      onChange={(e) => {
                        updateFromHsl(
                          color.hsl.h,
                          parseInt(e.target.value),
                          color.hsl.l
                        );
                      }}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Lightness</Label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={color.hsl.l}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0;
                          updateFromHsl(color.hsl.h, color.hsl.s, value);
                        }}
                        className="w-20 font-mono text-center"
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={color.hsl.l}
                      onChange={(e) => {
                        updateFromHsl(
                          color.hsl.h,
                          color.hsl.s,
                          parseInt(e.target.value)
                        );
                      }}
                      className="w-full"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Color Formats & Saved Colors */}
            <div className="space-y-6">
              {/* Color Formats */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Color Formats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(formatValues).map(([format, value]) => (
                    <div
                      key={format}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                    >
                      <span className="text-sm font-medium text-muted-foreground w-16">
                        {format}
                      </span>
                      <code className="flex-1 text-sm font-mono truncate">
                        {value}
                      </code>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={() => copyToClipboard(format, value)}
                      >
                        {copiedFormat === format ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Saved Colors */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Saved Colors</CardTitle>
                </CardHeader>
                <CardContent>
                  {savedColors.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No saved colors yet. Click the + button to save a color.
                    </p>
                  ) : (
                    <div className="grid grid-cols-6 gap-2">
                      {savedColors.map((savedColor) => (
                        <div
                          key={savedColor.hex}
                          className="group relative aspect-square rounded-lg cursor-pointer border-2 border-transparent hover:border-primary transition-colors"
                          style={{ backgroundColor: savedColor.hex }}
                          onClick={() => updateColor(savedColor.hex)}
                          title={savedColor.hex}
                        >
                          <button
                            className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeColor(savedColor.hex);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Color Info */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Color Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Hex</p>
                      <p className="font-mono font-medium">{color.hex}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">RGB</p>
                      <p className="font-mono font-medium">
                        {color.rgb.r}, {color.rgb.g}, {color.rgb.b}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">HSL</p>
                      <p className="font-mono font-medium">
                        {color.hsl.h}°, {color.hsl.s}%, {color.hsl.l}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">HSV</p>
                      <p className="font-mono font-medium">
                        {color.hsv.h}°, {color.hsv.s}%, {color.hsv.v}%
                      </p>
                    </div>
                  </div>

                  {/* Complementary Colors */}
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Complementary
                    </p>
                    <div className="flex gap-2">
                      <div
                        className="flex-1 h-8 rounded cursor-pointer"
                        style={{ backgroundColor: color.hex }}
                        onClick={() => updateColor(color.hex)}
                        title={color.hex}
                      />
                      <div
                        className="flex-1 h-8 rounded cursor-pointer"
                        style={{
                          backgroundColor: (() => {
                            const comp = hslToRgb(
                              (color.hsl.h + 180) % 360,
                              color.hsl.s,
                              color.hsl.l
                            );
                            return rgbToHex(comp.r, comp.g, comp.b);
                          })(),
                        }}
                        onClick={() =>
                          updateFromHsl(
                            (color.hsl.h + 180) % 360,
                            color.hsl.s,
                            color.hsl.l
                          )
                        }
                        title="Complementary"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
