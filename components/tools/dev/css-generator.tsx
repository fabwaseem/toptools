"use client";

import { useState, useMemo } from "react";
import { Paintbrush, Copy, Check, Trash2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

type GeneratorType = "gradient" | "shadow" | "border-radius" | "transform";

export function CSSGenerator() {
  const [type, setType] = useState<GeneratorType>("gradient");
  const [gradientColors, setGradientColors] = useState(["#3b82f6", "#8b5cf6"]);
  const [gradientDirection, setGradientDirection] = useState("to right");
  const [shadowX, setShadowX] = useState([0]);
  const [shadowY, setShadowY] = useState([4]);
  const [shadowBlur, setShadowBlur] = useState([8]);
  const [shadowSpread, setShadowSpread] = useState([0]);
  const [shadowColor, setShadowColor] = useState("#000000");
  const [shadowOpacity, setShadowOpacity] = useState([0.2]);
  const [borderRadius, setBorderRadius] = useState([8]);
  const [transformType, setTransformType] = useState("rotate");
  const [transformValue, setTransformValue] = useState("45deg");
  const [generated, setGenerated] = useState("");
  const [copied, setCopied] = useState(false);

  const generateCSS = () => {
    let css = "";

    switch (type) {
      case "gradient":
        css = `background: linear-gradient(${gradientDirection}, ${gradientColors.join(", ")});`;
        break;
      case "shadow":
        const opacity = shadowOpacity[0];
        const rgba = hexToRgba(shadowColor, opacity);
        css = `box-shadow: ${shadowX[0]}px ${shadowY[0]}px ${shadowBlur[0]}px ${shadowSpread[0]}px ${rgba};`;
        break;
      case "border-radius":
        css = `border-radius: ${borderRadius[0]}px;`;
        break;
      case "transform":
        css = `transform: ${transformType}(${transformValue});`;
        break;
    }

    setGenerated(css);
    toast.success("CSS generated");
  };

  const hexToRgba = (hex: string, opacity: number): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  const copyCSS = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setGenerated("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Paintbrush className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                CSS Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate CSS for gradients, shadows, and more
            </p>
          </div>

          {/* Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle>CSS Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={type} onValueChange={(v) => setType(v as GeneratorType)}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="gradient">Gradient</TabsTrigger>
                  <TabsTrigger value="shadow">Shadow</TabsTrigger>
                  <TabsTrigger value="border-radius">Border Radius</TabsTrigger>
                  <TabsTrigger value="transform">Transform</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Generator Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {type === "gradient" && (
                <>
                  <div>
                    <Label>Colors</Label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      {gradientColors.map((color, i) => (
                        <Input
                          key={i}
                          type="color"
                          value={color}
                          onChange={(e) => {
                            const newColors = [...gradientColors];
                            newColors[i] = e.target.value;
                            setGradientColors(newColors);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Direction</Label>
                    <select
                      value={gradientDirection}
                      onChange={(e) => setGradientDirection(e.target.value)}
                      className="w-full mt-1 p-2 border rounded"
                    >
                      <option value="to right">To Right</option>
                      <option value="to left">To Left</option>
                      <option value="to bottom">To Bottom</option>
                      <option value="to top">To Top</option>
                      <option value="45deg">45deg</option>
                      <option value="90deg">90deg</option>
                      <option value="135deg">135deg</option>
                    </select>
                  </div>
                </>
              )}

              {type === "shadow" && (
                <>
                  <div>
                    <Label>X: {shadowX[0]}px</Label>
                    <Slider value={shadowX} onValueChange={setShadowX} min={-20} max={20} />
                  </div>
                  <div>
                    <Label>Y: {shadowY[0]}px</Label>
                    <Slider value={shadowY} onValueChange={setShadowY} min={-20} max={20} />
                  </div>
                  <div>
                    <Label>Blur: {shadowBlur[0]}px</Label>
                    <Slider value={shadowBlur} onValueChange={setShadowBlur} min={0} max={50} />
                  </div>
                  <div>
                    <Label>Spread: {shadowSpread[0]}px</Label>
                    <Slider value={shadowSpread} onValueChange={setShadowSpread} min={-10} max={10} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Color</Label>
                      <Input
                        type="color"
                        value={shadowColor}
                        onChange={(e) => setShadowColor(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Opacity: {shadowOpacity[0].toFixed(2)}</Label>
                      <Slider value={shadowOpacity} onValueChange={setShadowOpacity} min={0} max={1} step={0.01} />
                    </div>
                  </div>
                </>
              )}

              {type === "border-radius" && (
                <div>
                  <Label>Radius: {borderRadius[0]}px</Label>
                  <Slider value={borderRadius} onValueChange={setBorderRadius} min={0} max={50} />
                </div>
              )}

              {type === "transform" && (
                <>
                  <div>
                    <Label>Transform Type</Label>
                    <select
                      value={transformType}
                      onChange={(e) => setTransformType(e.target.value)}
                      className="w-full mt-1 p-2 border rounded"
                    >
                      <option value="rotate">Rotate</option>
                      <option value="scale">Scale</option>
                      <option value="translateX">Translate X</option>
                      <option value="translateY">Translate Y</option>
                      <option value="skewX">Skew X</option>
                      <option value="skewY">Skew Y</option>
                    </select>
                  </div>
                  <div>
                    <Label>Value</Label>
                    <Input
                      value={transformValue}
                      onChange={(e) => setTransformValue(e.target.value)}
                      placeholder="45deg, 1.5, 20px..."
                      className="mt-1"
                    />
                  </div>
                </>
              )}

              <Button onClick={generateCSS} className="w-full">
                Generate CSS
              </Button>
            </CardContent>
          </Card>

          {/* Generated CSS */}
          {generated && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Generated CSS</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copyCSS}>
                      {copied ? (
                        <Check className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={generated}
                  readOnly
                  className="font-mono text-sm min-h-[100px]"
                />
                {type === "gradient" && (
                  <div
                    className="mt-4 h-32 rounded-lg"
                    style={{
                      background: `linear-gradient(${gradientDirection}, ${gradientColors.join(", ")})`,
                    }}
                  />
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
