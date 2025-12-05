"use client";

import { useState, useCallback } from "react";
import { Blend, Copy, Check, Plus, Trash2, RotateCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface ColorStop {
  color: string;
  position: number;
}

type GradientType = "linear" | "radial" | "conic";
type RadialShape = "circle" | "ellipse";

export function GradientGenerator() {
  const [colors, setColors] = useState<ColorStop[]>([
    { color: "#6366f1", position: 0 },
    { color: "#ec4899", position: 100 },
  ]);
  const [gradientType, setGradientType] = useState<GradientType>("linear");
  const [angle, setAngle] = useState(90);
  const [radialShape, setRadialShape] = useState<RadialShape>("circle");
  const [copied, setCopied] = useState<string | null>(null);

  const addColor = () => {
    if (colors.length >= 6) {
      toast.error("Maximum 6 colors allowed");
      return;
    }
    const lastPosition = colors[colors.length - 1]?.position || 0;
    const newPosition = Math.min(100, lastPosition + 20);
    setColors([...colors, { color: "#10b981", position: newPosition }]);
  };

  const removeColor = (index: number) => {
    if (colors.length <= 2) {
      toast.error("Minimum 2 colors required");
      return;
    }
    setColors(colors.filter((_, i) => i !== index));
  };

  const updateColor = (index: number, field: "color" | "position", value: string | number) => {
    const newColors = [...colors];
    if (field === "color") {
      newColors[index].color = value as string;
    } else {
      newColors[index].position = value as number;
    }
    setColors(newColors);
  };

  const generateCSS = useCallback(() => {
    const sortedColors = [...colors].sort((a, b) => a.position - b.position);
    const colorStops = sortedColors
      .map((c) => `${c.color} ${c.position}%`)
      .join(", ");

    switch (gradientType) {
      case "linear":
        return `linear-gradient(${angle}deg, ${colorStops})`;
      case "radial":
        return `radial-gradient(${radialShape}, ${colorStops})`;
      case "conic":
        return `conic-gradient(from ${angle}deg, ${colorStops})`;
      default:
        return "";
    }
  }, [colors, gradientType, angle, radialShape]);

  const css = generateCSS();

  const copyToClipboard = async (text: string, type: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(null), 2000);
  };

  const randomGradient = () => {
    const randomColor = () =>
      "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0");
    setColors([
      { color: randomColor(), position: 0 },
      { color: randomColor(), position: 100 },
    ]);
    setAngle(Math.floor(Math.random() * 360));
  };

  const tailwindClass = `bg-gradient-to-r from-[${colors[0]?.color}] to-[${colors[colors.length - 1]?.color}]`;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Preview */}
          <Card>
            <CardContent className="p-6">
              <div
                className="h-64 rounded-xl shadow-inner transition-all duration-300"
                style={{ background: css }}
              />
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Controls */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Settings</CardTitle>
                  <Button variant="ghost" size="sm" onClick={randomGradient}>
                    <RotateCw className="h-4 w-4 mr-1" />
                    Random
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Gradient Type */}
                <div className="space-y-2">
                  <Label>Gradient Type</Label>
                  <Select
                    value={gradientType}
                    onValueChange={(v) => setGradientType(v as GradientType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="linear">Linear</SelectItem>
                      <SelectItem value="radial">Radial</SelectItem>
                      <SelectItem value="conic">Conic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Angle / Shape */}
                {(gradientType === "linear" || gradientType === "conic") && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Angle</Label>
                      <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded">
                        {angle}°
                      </span>
                    </div>
                    <Slider
                      value={[angle]}
                      onValueChange={(v) => setAngle(v[0])}
                      min={0}
                      max={360}
                      step={1}
                    />
                  </div>
                )}

                {gradientType === "radial" && (
                  <div className="space-y-2">
                    <Label>Shape</Label>
                    <Select
                      value={radialShape}
                      onValueChange={(v) => setRadialShape(v as RadialShape)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="circle">Circle</SelectItem>
                        <SelectItem value="ellipse">Ellipse</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Color Stops */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Color Stops</Label>
                    <Button variant="ghost" size="sm" onClick={addColor}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {colors.map((stop, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="color"
                          value={stop.color}
                          onChange={(e) => updateColor(index, "color", e.target.value)}
                          className="h-10 w-14 rounded border cursor-pointer shrink-0"
                        />
                        <Input
                          value={stop.color}
                          onChange={(e) => updateColor(index, "color", e.target.value)}
                          className="font-mono flex-1"
                        />
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={stop.position}
                          onChange={(e) =>
                            updateColor(index, "position", parseInt(e.target.value) || 0)
                          }
                          className="w-20 font-mono"
                        />
                        <span className="text-sm text-muted-foreground">%</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeColor(index)}
                          disabled={colors.length <= 2}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generated Code */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Generated Code</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* CSS */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>CSS</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(`background: ${css};`, "css")}
                    >
                      {copied === "css" ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 font-mono text-sm break-all">
                    background: {css};
                  </div>
                </div>

                {/* Tailwind (approximate) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Tailwind CSS (approximate)</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(tailwindClass, "tailwind")}
                    >
                      {copied === "tailwind" ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 font-mono text-sm break-all">
                    {tailwindClass}
                  </div>
                </div>

                {/* Inline Style */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Inline Style</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(`style={{ background: '${css}' }}`, "inline")
                      }
                    >
                      {copied === "inline" ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 font-mono text-sm break-all">
                    {`style={{ background: '${css}' }}`}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

