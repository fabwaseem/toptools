"use client";

import { useState } from "react";
import { Droplets, Copy, Check } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : null;
};

const rgbToHex = (r: number, g: number, b: number) => {
  return "#" + [r, g, b].map((x) => {
    const hex = x.toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }).join("");
};

export function ColorMixer() {
  const [color1, setColor1] = useState("#ff0000");
  const [color2, setColor2] = useState("#0000ff");
  const [ratio, setRatio] = useState([50]);
  const [copied, setCopied] = useState(false);

  const mix = () => {
    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);

    if (!rgb1 || !rgb2) return "#000000";

    const r = Math.round(rgb1.r * (ratio[0] / 100) + rgb2.r * ((100 - ratio[0]) / 100));
    const g = Math.round(rgb1.g * (ratio[0] / 100) + rgb2.g * ((100 - ratio[0]) / 100));
    const b = Math.round(rgb1.b * (ratio[0] / 100) + rgb2.b * ((100 - ratio[0]) / 100));

    return rgbToHex(r, g, b);
  };

  const mixedColor = mix();

  const copyColor = async () => {
    try {
      await navigator.clipboard.writeText(mixedColor);
      setCopied(true);
      toast.success(`Copied ${mixedColor}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Droplets className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Color Mixer</h1>
            </div>
            <p className="text-muted-foreground mt-2">Mix two colors together</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Color Mixer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Color 1</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="color"
                      value={color1}
                      onChange={(e) => setColor1(e.target.value)}
                      className="w-20 h-10"
                    />
                    <Input
                      value={color1}
                      onChange={(e) => setColor1(e.target.value)}
                      className="flex-1 font-mono"
                    />
                  </div>
                </div>
                <div>
                  <Label>Color 2</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="color"
                      value={color2}
                      onChange={(e) => setColor2(e.target.value)}
                      className="w-20 h-10"
                    />
                    <Input
                      value={color2}
                      onChange={(e) => setColor2(e.target.value)}
                      className="flex-1 font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label>Mix Ratio: {ratio[0]}% Color 1, {100 - ratio[0]}% Color 2</Label>
                <Slider
                  value={ratio}
                  onValueChange={setRatio}
                  min={0}
                  max={100}
                  step={1}
                  className="mt-2"
                />
              </div>

              <div className="p-6 rounded-lg border-2" style={{ backgroundColor: mixedColor }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Mixed Color</p>
                    <p className="text-2xl font-bold font-mono">{mixedColor}</p>
                  </div>
                  <Button variant="outline" onClick={copyColor}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
