"use client";

import { useState, useRef, useCallback } from "react";
import { Grid3X3, Upload, Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export function ImagePixelate() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [pixelatedImage, setPixelatedImage] = useState<string | null>(null);
  const [pixelSize, setPixelSize] = useState(10);
  const [originalSize, setOriginalSize] = useState({ width: 0, height: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setOriginalSize({ width: img.width, height: img.height });
        setOriginalImage(event.target?.result as string);
        pixelateImage(event.target?.result as string, pixelSize);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const pixelateImage = useCallback((imageSrc: string, size: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;

      // Scale down
      const w = img.width / size;
      const h = img.height / size;

      // Draw small version
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, w, h);

      // Scale back up
      ctx.drawImage(canvas, 0, 0, w, h, 0, 0, img.width, img.height);

      setPixelatedImage(canvas.toDataURL("image/png"));
    };
    img.src = imageSrc;
  }, []);

  const handlePixelSizeChange = (value: number[]) => {
    setPixelSize(value[0]);
    if (originalImage) {
      pixelateImage(originalImage, value[0]);
    }
  };

  const download = () => {
    if (!pixelatedImage) return;
    const a = document.createElement("a");
    a.href = pixelatedImage;
    a.download = `pixelated-${pixelSize}px.png`;
    a.click();
    toast.success("Downloaded");
  };

  const clear = () => {
    setOriginalImage(null);
    setPixelatedImage(null);
    setPixelSize(10);
    if (fileInputRef.current) fileInputRef.current.value = "";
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

              {!originalImage ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Upload an image</p>
                  <p className="text-sm text-muted-foreground">
                    PNG, JPG, WebP supported
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {originalSize.width} x {originalSize.height}
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={download}>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                      <Button variant="ghost" onClick={clear}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Pixel Size Control */}
                  <div>
                    <Label>Pixel Size: {pixelSize}px</Label>
                    <Slider
                      value={[pixelSize]}
                      onValueChange={handlePixelSizeChange}
                      min={2}
                      max={50}
                      step={1}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>Subtle</span>
                      <span>Heavy</span>
                    </div>
                  </div>

                  {/* Comparison */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label className="block mb-2">Original</Label>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={originalImage}
                        alt="Original"
                        className="w-full rounded-lg"
                      />
                    </div>
                    <div>
                      <Label className="block mb-2">Pixelated</Label>
                      {pixelatedImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={pixelatedImage}
                          alt="Pixelated"
                          className="w-full rounded-lg"
                          style={{ imageRendering: "pixelated" }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Hidden Canvas */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
}
