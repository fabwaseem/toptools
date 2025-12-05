"use client";

import { useState } from "react";
import { Palette, RefreshCw, Copy, Check, Lock, Unlock } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
  locked: boolean;
}

function generateRandomColor(): string {
  return (
    "#" +
    Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0")
  );
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "rgb(0, 0, 0)";
  return `rgb(${parseInt(result[1], 16)}, ${parseInt(
    result[2],
    16
  )}, ${parseInt(result[3], 16)})`;
}

function hexToHsl(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "hsl(0, 0%, 0%)";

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

  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(
    l * 100
  )}%)`;
}

function createColorInfo(hex: string, locked = false): ColorInfo {
  return {
    hex: hex.toUpperCase(),
    rgb: hexToRgb(hex),
    hsl: hexToHsl(hex),
    locked,
  };
}

function isLightColor(hex: string): boolean {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return false;
  const r = parseInt(result[1], 16);
  const g = parseInt(result[2], 16);
  const b = parseInt(result[3], 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128;
}

export function RandomColor() {
  const [colors, setColors] = useState<ColorInfo[]>(() =>
    Array.from({ length: 5 }, () => createColorInfo(generateRandomColor()))
  );
  const [history, setHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const generateColors = () => {
    setColors((prev) =>
      prev.map((color) =>
        color.locked ? color : createColorInfo(generateRandomColor())
      )
    );
  };

  const toggleLock = (index: number) => {
    setColors((prev) =>
      prev.map((color, i) =>
        i === index ? { ...color, locked: !color.locked } : color
      )
    );
  };

  const copyColor = async (value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(value);
    if (!history.includes(value)) {
      setHistory((prev) => [value, ...prev].slice(0, 20));
    }
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAllColors = async () => {
    const text = colors.map((c) => c.hex).join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("All colors copied");
  };

  const addColor = () => {
    if (colors.length < 10) {
      setColors((prev) => [...prev, createColorInfo(generateRandomColor())]);
    }
  };

  const removeColor = (index: number) => {
    if (colors.length > 2) {
      setColors((prev) => prev.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-2">
                  <Button onClick={generateColors}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Generate
                  </Button>
                  <Button
                    variant="outline"
                    onClick={addColor}
                    disabled={colors.length >= 10}
                  >
                    + Add Color
                  </Button>
                </div>
                <Button variant="outline" onClick={copyAllColors}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy All
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Press <kbd className="px-1 bg-muted rounded">Space</kbd> to
                generate new colors. Click the lock icon to keep a color.
              </p>
            </CardContent>
          </Card>

          {/* Color Palette */}
          <Card>
            <CardContent className="p-0">
              <div className="flex h-48 rounded-lg overflow-hidden">
                {colors.map((color, index) => (
                  <div
                    key={index}
                    className="flex-1 relative group cursor-pointer"
                    style={{ backgroundColor: color.hex }}
                    onClick={() => copyColor(color.hex)}
                  >
                    <div
                      className={`absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity ${
                        isLightColor(color.hex) ? "text-black" : "text-white"
                      }`}
                    >
                      {copied === color.hex ? (
                        <Check className="h-6 w-6 mb-2" />
                      ) : (
                        <Copy className="h-6 w-6 mb-2" />
                      )}
                      <span className="font-mono text-sm">{color.hex}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Color Details */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colors.map((color, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-16 h-16 rounded-lg shrink-0 cursor-pointer"
                      style={{ backgroundColor: color.hex }}
                      onClick={() => copyColor(color.hex)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold">{color.hex}</span>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => toggleLock(index)}
                          >
                            {color.locked ? (
                              <Lock className="h-4 w-4 text-primary" />
                            ) : (
                              <Unlock className="h-4 w-4 text-muted-foreground" />
                            )}
                          </Button>
                          {colors.length > 2 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => removeColor(index)}
                            >
                              ×
                            </Button>
                          )}
                        </div>
                      </div>
                      <button
                        className="text-xs text-muted-foreground hover:text-foreground block text-left"
                        onClick={() => copyColor(color.rgb)}
                      >
                        {color.rgb}
                      </button>
                      <button
                        className="text-xs text-muted-foreground hover:text-foreground block text-left"
                        onClick={() => copyColor(color.hsl)}
                      >
                        {color.hsl}
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* History */}
          {history.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Recently Copied</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {history.map((hex, index) => (
                    <button
                      key={index}
                      className="w-10 h-10 rounded border hover:scale-110 transition-transform"
                      style={{ backgroundColor: hex }}
                      onClick={() => copyColor(hex)}
                      title={hex}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
