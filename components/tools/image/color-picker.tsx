"use client";

import { useState, useRef, useCallback } from "react";
import { Pipette, Upload, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export function ImageColorPicker() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [colorFormat, setColorFormat] = useState<"hex" | "rgb" | "hsl">("hex");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setSelectedColor(null);
  };

  const handleImageClick = useCallback(
    (e: React.MouseEvent<HTMLImageElement>) => {
      if (!imageUrl || !canvasRef.current) return;

      const img = e.currentTarget;
      const rect = img.getBoundingClientRect();
      const x = Math.floor(
        ((e.clientX - rect.left) / rect.width) * img.naturalWidth
      );
      const y = Math.floor(
        ((e.clientY - rect.top) / rect.height) * img.naturalHeight
      );

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const image = new Image();
      image.onload = () => {
        canvas.width = image.width;
        canvas.height = image.height;
        ctx.drawImage(image, 0, 0);

        const imageData = ctx.getImageData(x, y, 1, 1);
        const [r, g, b] = imageData.data;

        const hex = `#${[r, g, b]
          .map((v) => v.toString(16).padStart(2, "0"))
          .join("")}`;
        const rgb = `rgb(${r}, ${g}, ${b})`;
        const hsl = rgbToHsl(r, g, b);

        let color: string;
        switch (colorFormat) {
          case "hex":
            color = hex;
            break;
          case "rgb":
            color = rgb;
            break;
          case "hsl":
            color = hsl;
            break;
          default:
            color = hex;
        }

        setSelectedColor(color);
      };
      image.src = imageUrl;
    },
    [imageUrl, colorFormat]
  );

  const rgbToHsl = (r: number, g: number, b: number): string => {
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

    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(
      l * 100
    )}%)`;
  };

  const copyColor = async () => {
    if (!selectedColor) return;
    await navigator.clipboard.writeText(selectedColor);
    toast.success("Color copied");
  };

  const clear = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setSelectedColor(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getHexFromColor = (color: string): string => {
    if (color.startsWith("#")) return color;
    if (color.startsWith("rgb")) {
      const match = color.match(/\d+/g);
      if (match && match.length >= 3) {
        const [r, g, b] = match.map(Number);
        return `#${[r, g, b]
          .map((v) => v.toString(16).padStart(2, "0"))
          .join("")}`;
      }
    }
    return "#000000";
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload */}
          <Card>
            <CardContent className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!imageUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Upload an image</p>
                  <p className="text-sm text-muted-foreground">
                    Click on the image to pick colors
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Click on image to pick color</Label>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Color picker"
                    onClick={handleImageClick}
                    className="w-full rounded-lg cursor-crosshair border"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Selected Color */}
          {selectedColor && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label>Selected Color</Label>
                  <div className="flex gap-2">
                    <select
                      value={colorFormat}
                      onChange={(e) =>
                        setColorFormat(e.target.value as "hex" | "rgb" | "hsl")
                      }
                      className="border rounded px-2 py-1 bg-background text-sm"
                    >
                      <option value="hex">HEX</option>
                      <option value="rgb">RGB</option>
                      <option value="hsl">HSL</option>
                    </select>
                    <Button variant="outline" size="sm" onClick={copyColor}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div
                    className="w-24 h-24 rounded-lg border-2 border-border"
                    style={{ backgroundColor: getHexFromColor(selectedColor) }}
                  />
                  <div className="flex-1">
                    <p className="text-2xl font-mono font-bold">
                      {selectedColor}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Click on image to pick another color
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Hidden Canvas */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
}
