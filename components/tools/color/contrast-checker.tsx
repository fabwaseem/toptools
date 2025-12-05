"use client";

import { useState, useMemo } from "react";
import { Contrast, Check, X } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [0, 0, 0];
  return [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16),
  ];
}

function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const l1 = getLuminance(...rgb1);
  const l2 = getLuminance(...rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

interface WCAGLevel {
  level: string;
  normalText: boolean;
  largeText: boolean;
  uiComponents: boolean;
}

function getWCAGCompliance(ratio: number): WCAGLevel[] {
  return [
    {
      level: "AAA",
      normalText: ratio >= 7,
      largeText: ratio >= 4.5,
      uiComponents: ratio >= 4.5,
    },
    {
      level: "AA",
      normalText: ratio >= 4.5,
      largeText: ratio >= 3,
      uiComponents: ratio >= 3,
    },
  ];
}

export function ContrastChecker() {
  const [foreground, setForeground] = useState("#000000");
  const [background, setBackground] = useState("#FFFFFF");

  const { ratio, compliance, ratingText, ratingColor } = useMemo(() => {
    const r = getContrastRatio(foreground, background);
    const c = getWCAGCompliance(r);

    let text = "Poor";
    let color = "text-red-500";

    if (r >= 7) {
      text = "Excellent";
      color = "text-green-500";
    } else if (r >= 4.5) {
      text = "Good";
      color = "text-green-500";
    } else if (r >= 3) {
      text = "Fair";
      color = "text-yellow-500";
    }

    return {
      ratio: r.toFixed(2),
      compliance: c,
      ratingText: text,
      ratingColor: color,
    };
  }, [foreground, background]);

  const swapColors = () => {
    const temp = foreground;
    setForeground(background);
    setBackground(temp);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Color Inputs */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Label>Foreground (Text) Color</Label>
                  <div className="flex gap-2 mt-1">
                    <div
                      className="w-12 h-10 rounded border cursor-pointer"
                      style={{ backgroundColor: foreground }}
                      onClick={() =>
                        document.getElementById("fgInput")?.click()
                      }
                    />
                    <input
                      id="fgInput"
                      type="color"
                      value={foreground}
                      onChange={(e) => setForeground(e.target.value)}
                      className="sr-only"
                    />
                    <Input
                      value={foreground}
                      onChange={(e) => setForeground(e.target.value)}
                      className="flex-1 font-mono"
                    />
                  </div>
                </div>
                <div>
                  <Label>Background Color</Label>
                  <div className="flex gap-2 mt-1">
                    <div
                      className="w-12 h-10 rounded border cursor-pointer"
                      style={{ backgroundColor: background }}
                      onClick={() =>
                        document.getElementById("bgInput")?.click()
                      }
                    />
                    <input
                      id="bgInput"
                      type="color"
                      value={background}
                      onChange={(e) => setBackground(e.target.value)}
                      className="sr-only"
                    />
                    <Input
                      value={background}
                      onChange={(e) => setBackground(e.target.value)}
                      className="flex-1 font-mono"
                    />
                  </div>
                </div>
              </div>
              <button
                onClick={swapColors}
                className="mt-4 text-sm text-primary hover:underline"
              >
                ↔ Swap colors
              </button>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardContent className="p-0 overflow-hidden">
              <div
                className="p-8"
                style={{ backgroundColor: background, color: foreground }}
              >
                <h3 className="text-3xl font-bold mb-2">Sample Text</h3>
                <p className="text-lg mb-4">
                  This is how your text will look with the selected color
                  combination. Make sure it&apos;s easy to read!
                </p>
                <p className="text-sm">
                  Small text is harder to read and requires higher contrast
                  ratios for accessibility compliance.
                </p>
                <button
                  className="mt-4 px-4 py-2 rounded border-2"
                  style={{ borderColor: foreground }}
                >
                  Sample Button
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Contrast Ratio */}
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-6xl font-bold mb-2">{ratio}:1</div>
              <div className={`text-xl font-medium ${ratingColor}`}>
                {ratingText}
              </div>
            </CardContent>
          </Card>

          {/* WCAG Compliance */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">WCAG Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-4">Level</th>
                      <th className="text-center py-2 px-4">Normal Text</th>
                      <th className="text-center py-2 px-4">Large Text</th>
                      <th className="text-center py-2 px-4">UI Components</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compliance.map((level) => (
                      <tr key={level.level} className="border-b last:border-0">
                        <td className="py-3 px-4">
                          <Badge variant="secondary">{level.level}</Badge>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {level.normalText ? (
                            <Check className="h-5 w-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="h-5 w-5 text-red-500 mx-auto" />
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {level.largeText ? (
                            <Check className="h-5 w-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="h-5 w-5 text-red-500 mx-auto" />
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {level.uiComponents ? (
                            <Check className="h-5 w-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="h-5 w-5 text-red-500 mx-auto" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 space-y-2 text-sm text-muted-foreground">
                <p>
                  <strong>Normal text:</strong> Less than 18pt (or 14pt bold)
                </p>
                <p>
                  <strong>Large text:</strong> At least 18pt (or 14pt bold)
                </p>
                <p>
                  <strong>AA:</strong> Minimum recommended for most text
                </p>
                <p>
                  <strong>AAA:</strong> Enhanced accessibility, ideal for
                  critical content
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
