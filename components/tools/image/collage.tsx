"use client";

import { useState, useRef } from "react";
import { Grid, Upload, Download, Trash2, Plus, X } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

type Layout = "2x2" | "3x2" | "4x3" | "1x3" | "3x1" | "custom";

interface ImageItem {
  id: string;
  url: string;
  file: File;
}

export function ImageCollage() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [layout, setLayout] = useState<Layout>("2x2");
  const [gap, setGap] = useState(10);
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [collageUrl, setCollageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: ImageItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file);
        newImages.push({ id: Date.now().toString() + i, url, file });
      }
    }

    setImages((prev) => [...prev, ...newImages]);
    toast.success(`Added ${newImages.length} image(s)`);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const item = prev.find((img) => img.id === id);
      if (item) URL.revokeObjectURL(item.url);
      return prev.filter((img) => img.id !== id);
    });
  };

  const getLayoutDimensions = (): [number, number] => {
    switch (layout) {
      case "2x2":
        return [2, 2];
      case "3x2":
        return [3, 2];
      case "4x3":
        return [4, 3];
      case "1x3":
        return [1, 3];
      case "3x1":
        return [3, 1];
      default:
        return [2, 2];
    }
  };

  const createCollage = () => {
    if (images.length === 0) {
      toast.error("Add at least one image");
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const [cols, rows] = getLayoutDimensions();
    const cellWidth = 400;
    const cellHeight = 300;
    const totalWidth = cols * cellWidth + (cols - 1) * gap;
    const totalHeight = rows * cellHeight + (rows - 1) * gap;

    canvas.width = totalWidth;
    canvas.height = totalHeight;

    // Fill background
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, totalWidth, totalHeight);

    // Draw images
    const imagePromises = images.slice(0, cols * rows).map((item, index) => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          const col = index % cols;
          const row = Math.floor(index / cols);
          const x = col * (cellWidth + gap);
          const y = row * (cellHeight + gap);

          // Calculate scaling to fit cell
          const scale = Math.min(
            cellWidth / img.width,
            cellHeight / img.height
          );
          const scaledWidth = img.width * scale;
          const scaledHeight = img.height * scale;
          const offsetX = (cellWidth - scaledWidth) / 2;
          const offsetY = (cellHeight - scaledHeight) / 2;

          ctx.drawImage(
            img,
            x + offsetX,
            y + offsetY,
            scaledWidth,
            scaledHeight
          );
          resolve();
        };
        img.onerror = () => resolve();
        img.src = item.url;
      });
    });

    Promise.all(imagePromises).then(() => {
      setCollageUrl(canvas.toDataURL("image/png"));
      toast.success("Collage created");
    });
  };

  const download = () => {
    if (!collageUrl) return;
    const a = document.createElement("a");
    a.href = collageUrl;
    a.download = "collage.png";
    a.click();
    toast.success("Downloaded");
  };

  const clear = () => {
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setImages([]);
    setCollageUrl(null);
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
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
              >
                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">Upload images</p>
                <p className="text-sm text-muted-foreground">
                  Select multiple images to create a collage
                </p>
              </div>

              {images.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label>Selected Images ({images.length})</Label>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear All
                    </Button>
                  </div>
                  <div className="grid gap-2 grid-cols-4 sm:grid-cols-6">
                    {images.map((item) => (
                      <div key={item.id} className="relative group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.url}
                          alt="Preview"
                          className="w-full h-20 object-cover rounded"
                        />
                        <Button
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                          onClick={() => removeImage(item.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Options */}
          {images.length > 0 && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label>Layout</Label>
                  <Select
                    value={layout}
                    onValueChange={(v) => setLayout(v as Layout)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2x2">2x2 Grid</SelectItem>
                      <SelectItem value="3x2">3x2 Grid</SelectItem>
                      <SelectItem value="4x3">4x3 Grid</SelectItem>
                      <SelectItem value="1x3">1x3 Vertical</SelectItem>
                      <SelectItem value="3x1">3x1 Horizontal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Gap: {gap}px</Label>
                  <Slider
                    value={[gap]}
                    onValueChange={([v]) => setGap(v)}
                    min={0}
                    max={50}
                    step={5}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="bgColor">Background Color</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="color"
                      id="bgColor"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="w-16 h-10 p-1 cursor-pointer"
                    />
                    <Input
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="flex-1 font-mono"
                    />
                  </div>
                </div>

                <Button onClick={createCollage} className="w-full">
                  <Grid className="h-4 w-4 mr-2" />
                  Create Collage
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Preview */}
          {collageUrl && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label>Collage Preview</Label>
                  <Button onClick={download}>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={collageUrl}
                  alt="Collage"
                  className="w-full rounded-lg"
                />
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
