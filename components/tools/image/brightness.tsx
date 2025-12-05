"use client";

import { useState, useRef, useEffect } from "react";
import { Sun, Upload, Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export function ImageBrightness() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [adjustedImage, setAdjustedImage] = useState<string | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (originalImage) {
      applyAdjustments();
    }
  }, [originalImage, brightness, contrast, saturation]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setOriginalImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const applyAdjustments = () => {
    if (!originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Brightness adjustment
      const brightnessFactor = (brightness - 100) / 100;
      // Contrast adjustment
      const contrastFactor =
        (259 * (contrast + 255)) / (255 * (259 - contrast));
      // Saturation adjustment
      const saturationFactor = saturation / 100;

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        // Apply brightness
        r = r + 255 * brightnessFactor;
        g = g + 255 * brightnessFactor;
        b = b + 255 * brightnessFactor;

        // Apply contrast
        r = contrastFactor * (r - 128) + 128;
        g = contrastFactor * (g - 128) + 128;
        b = contrastFactor * (b - 128) + 128;

        // Apply saturation
        const gray = r * 0.299 + g * 0.587 + b * 0.114;
        r = gray + (r - gray) * saturationFactor;
        g = gray + (g - gray) * saturationFactor;
        b = gray + (b - gray) * saturationFactor;

        // Clamp values
        data[i] = Math.max(0, Math.min(255, r));
        data[i + 1] = Math.max(0, Math.min(255, g));
        data[i + 2] = Math.max(0, Math.min(255, b));
      }

      ctx.putImageData(imageData, 0, 0);
      setAdjustedImage(canvas.toDataURL("image/png"));
    };
    img.src = originalImage;
  };

  const download = () => {
    if (!adjustedImage) return;
    const a = document.createElement("a");
    a.href = adjustedImage;
    a.download = "adjusted-image.png";
    a.click();
    toast.success("Downloaded");
  };

  const reset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
  };

  const clear = () => {
    if (originalImage) URL.revokeObjectURL(originalImage);
    setOriginalImage(null);
    setAdjustedImage(null);
    reset();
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
                    <Label>Image Preview</Label>
                    <div className="flex gap-2">
                      <Button onClick={download} disabled={!adjustedImage}>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                      <Button variant="ghost" size="sm" onClick={clear}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
                      <Label className="block mb-2">Adjusted</Label>
                      {adjustedImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={adjustedImage}
                          alt="Adjusted"
                          className="w-full rounded-lg"
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Controls */}
          {originalImage && (
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Brightness</Label>
                    <span className="text-sm text-muted-foreground">
                      {brightness}%
                    </span>
                  </div>
                  <Slider
                    value={[brightness]}
                    onValueChange={([v]) => setBrightness(v)}
                    min={0}
                    max={200}
                    step={5}
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Contrast</Label>
                    <span className="text-sm text-muted-foreground">
                      {contrast}%
                    </span>
                  </div>
                  <Slider
                    value={[contrast]}
                    onValueChange={([v]) => setContrast(v)}
                    min={0}
                    max={200}
                    step={5}
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Saturation</Label>
                    <span className="text-sm text-muted-foreground">
                      {saturation}%
                    </span>
                  </div>
                  <Slider
                    value={[saturation]}
                    onValueChange={([v]) => setSaturation(v)}
                    min={0}
                    max={200}
                    step={5}
                  />
                </div>

                <Button onClick={reset} variant="outline" className="w-full">
                  Reset to Default
                </Button>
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
