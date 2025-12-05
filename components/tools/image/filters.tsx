"use client";

import { useState, useRef, useEffect } from "react";
import { Wand2, Upload, Download, Trash2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type FilterType =
  | "none"
  | "grayscale"
  | "sepia"
  | "vintage"
  | "blur"
  | "sharpen"
  | "emboss"
  | "invert"
  | "brightness"
  | "contrast"
  | "saturate";

export function ImageFilters() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [filteredImage, setFilteredImage] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("none");
  const [intensity, setIntensity] = useState(100);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (originalImage && filter !== "none") {
      applyFilter();
    }
  }, [originalImage, filter, intensity]);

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

  const applyFilter = () => {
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

      // Handle filters that need special processing
      if (filter === "sharpen") {
        applySharpen(ctx, imageData, intensity);
        setFilteredImage(canvas.toDataURL("image/png"));
        return;
      }

      if (filter === "emboss") {
        applyEmboss(ctx, imageData, intensity);
        setFilteredImage(canvas.toDataURL("image/png"));
        return;
      }

      // Handle other filters
      switch (filter) {
        case "grayscale":
          applyGrayscale(data, intensity);
          break;
        case "sepia":
          applySepia(data, intensity);
          break;
        case "vintage":
          applyVintage(data, intensity);
          break;
        case "blur":
          // Blur requires more complex processing
          break;
        case "invert":
          applyInvert(data);
          break;
        case "brightness":
          applyBrightness(data, intensity);
          break;
        case "contrast":
          applyContrast(data, intensity);
          break;
        case "saturate":
          applySaturate(data, intensity);
          break;
      }

      // Put image data for filters that modify the data array
      if (filter !== "blur" && filter !== "none") {
        ctx.putImageData(imageData, 0, 0);
      }

      setFilteredImage(canvas.toDataURL("image/png"));
    };
    img.src = originalImage;
  };

  const applyGrayscale = (data: Uint8ClampedArray, intensity: number) => {
    const factor = intensity / 100;
    for (let i = 0; i < data.length; i += 4) {
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      data[i] = data[i] * (1 - factor) + gray * factor;
      data[i + 1] = data[i + 1] * (1 - factor) + gray * factor;
      data[i + 2] = data[i + 2] * (1 - factor) + gray * factor;
    }
  };

  const applySepia = (data: Uint8ClampedArray, intensity: number) => {
    const factor = intensity / 100;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      data[i] = Math.min(
        255,
        r * (1 - factor) + (r * 0.393 + g * 0.769 + b * 0.189) * factor
      );
      data[i + 1] = Math.min(
        255,
        g * (1 - factor) + (r * 0.349 + g * 0.686 + b * 0.168) * factor
      );
      data[i + 2] = Math.min(
        255,
        b * (1 - factor) + (r * 0.272 + g * 0.534 + b * 0.131) * factor
      );
    }
  };

  const applyVintage = (data: Uint8ClampedArray, intensity: number) => {
    const factor = intensity / 100;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(
        255,
        data[i] * (1 - factor) + (data[i] * 0.9 + 20) * factor
      );
      data[i + 1] = Math.min(
        255,
        data[i + 1] * (1 - factor) + (data[i + 1] * 0.85 + 10) * factor
      );
      data[i + 2] = Math.min(
        255,
        data[i + 2] * (1 - factor) + data[i + 2] * 0.8 * factor
      );
    }
  };

  const applyInvert = (data: Uint8ClampedArray) => {
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 255 - data[i];
      data[i + 1] = 255 - data[i + 1];
      data[i + 2] = 255 - data[i + 2];
    }
  };

  const applyBrightness = (data: Uint8ClampedArray, intensity: number) => {
    const factor = (intensity - 100) / 100;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.max(0, Math.min(255, data[i] + 255 * factor));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + 255 * factor));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + 255 * factor));
    }
  };

  const applyContrast = (data: Uint8ClampedArray, intensity: number) => {
    const factor = (259 * (intensity + 255)) / (255 * (259 - intensity));
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.max(0, Math.min(255, factor * (data[i] - 128) + 128));
      data[i + 1] = Math.max(
        0,
        Math.min(255, factor * (data[i + 1] - 128) + 128)
      );
      data[i + 2] = Math.max(
        0,
        Math.min(255, factor * (data[i + 2] - 128) + 128)
      );
    }
  };

  const applySaturate = (data: Uint8ClampedArray, intensity: number) => {
    const factor = intensity / 100;
    for (let i = 0; i < data.length; i += 4) {
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      data[i] = Math.max(0, Math.min(255, gray + (data[i] - gray) * factor));
      data[i + 1] = Math.max(
        0,
        Math.min(255, gray + (data[i + 1] - gray) * factor)
      );
      data[i + 2] = Math.max(
        0,
        Math.min(255, gray + (data[i + 2] - gray) * factor)
      );
    }
  };

  const applySharpen = (
    ctx: CanvasRenderingContext2D,
    imageData: ImageData,
    intensity: number
  ) => {
    const kernel = [
      0,
      -1 * (intensity / 100),
      0,
      -1 * (intensity / 100),
      1 + 4 * (intensity / 100),
      -1 * (intensity / 100),
      0,
      -1 * (intensity / 100),
      0,
    ];
    applyConvolution(ctx, imageData, kernel);
  };

  const applyEmboss = (
    ctx: CanvasRenderingContext2D,
    imageData: ImageData,
    intensity: number
  ) => {
    const factor = intensity / 100;
    const kernel = [
      -2 * factor,
      -1 * factor,
      0,
      -1 * factor,
      1 * factor,
      1 * factor,
      0,
      1 * factor,
      2 * factor,
    ];
    applyConvolution(ctx, imageData, kernel);
  };

  const applyConvolution = (
    ctx: CanvasRenderingContext2D,
    imageData: ImageData,
    kernel: number[]
  ) => {
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;
    const newData = new Uint8ClampedArray(data);

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const idx = ((y + ky) * width + (x + kx)) * 4 + c;
              const kIdx = (ky + 1) * 3 + (kx + 1);
              sum += data[idx] * kernel[kIdx];
            }
          }
          const idx = (y * width + x) * 4 + c;
          newData[idx] = Math.max(0, Math.min(255, sum + 128));
        }
      }
    }

    const newImageData = new ImageData(newData, width, height);
    ctx.putImageData(newImageData, 0, 0);
    setFilteredImage(canvasRef.current?.toDataURL("image/png") || null);
  };

  const download = () => {
    if (!filteredImage) return;
    const a = document.createElement("a");
    a.href = filteredImage;
    a.download = `filtered-${filter}.png`;
    a.click();
    toast.success("Downloaded");
  };

  const clear = () => {
    if (originalImage) URL.revokeObjectURL(originalImage);
    setOriginalImage(null);
    setFilteredImage(null);
    setFilter("none");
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
                      <Button onClick={download} disabled={!filteredImage}>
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
                      <Label className="block mb-2">Filtered ({filter})</Label>
                      {filteredImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={filteredImage}
                          alt="Filtered"
                          className="w-full rounded-lg"
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Filter Controls */}
          {originalImage && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label>Filter</Label>
                  <Select
                    value={filter}
                    onValueChange={(v) => setFilter(v as FilterType)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="grayscale">Grayscale</SelectItem>
                      <SelectItem value="sepia">Sepia</SelectItem>
                      <SelectItem value="vintage">Vintage</SelectItem>
                      <SelectItem value="blur">Blur</SelectItem>
                      <SelectItem value="sharpen">Sharpen</SelectItem>
                      <SelectItem value="emboss">Emboss</SelectItem>
                      <SelectItem value="invert">Invert</SelectItem>
                      <SelectItem value="brightness">Brightness</SelectItem>
                      <SelectItem value="contrast">Contrast</SelectItem>
                      <SelectItem value="saturate">Saturate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {filter !== "none" && filter !== "invert" && (
                  <div>
                    <Label>Intensity: {intensity}%</Label>
                    <Slider
                      value={[intensity]}
                      onValueChange={([v]) => setIntensity(v)}
                      min={0}
                      max={200}
                      step={5}
                      className="mt-2"
                    />
                  </div>
                )}

                <Button
                  onClick={applyFilter}
                  className="w-full"
                  disabled={filter === "none"}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Apply Filter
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
