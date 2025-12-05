"use client";

import { useState, useRef, useEffect } from "react";
import { Focus, Upload, Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

export function ImageBlur() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [blurredImage, setBlurredImage] = useState<string | null>(null);
  const [blurRadius, setBlurRadius] = useState(5);
  const [selectiveBlur, setSelectiveBlur] = useState(false);
  const [blurArea, setBlurArea] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (originalImage) {
      applyBlur();
    }
  }, [originalImage, blurRadius, selectiveBlur, blurArea]);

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

  const applyBlur = () => {
    if (!originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      if (selectiveBlur && blurArea.width > 0 && blurArea.height > 0) {
        // Selective blur - only blur selected area
        const imageData = ctx.getImageData(
          blurArea.x,
          blurArea.y,
          blurArea.width,
          blurArea.height
        );
        const blurred = boxBlur(imageData, blurRadius);
        ctx.putImageData(blurred, blurArea.x, blurArea.y);
      } else {
        // Full image blur
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const blurred = boxBlur(imageData, blurRadius);
        ctx.putImageData(blurred, 0, 0);
      }

      setBlurredImage(canvas.toDataURL("image/png"));
    };
    img.src = originalImage;
  };

  const boxBlur = (imageData: ImageData, radius: number): ImageData => {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const newData = new Uint8ClampedArray(data);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let r = 0,
          g = 0,
          b = 0,
          a = 0,
          count = 0;

        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const nx = x + dx;
            const ny = y + dy;

            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const idx = (ny * width + nx) * 4;
              r += data[idx];
              g += data[idx + 1];
              b += data[idx + 2];
              a += data[idx + 3];
              count++;
            }
          }
        }

        const idx = (y * width + x) * 4;
        newData[idx] = r / count;
        newData[idx + 1] = g / count;
        newData[idx + 2] = b / count;
        newData[idx + 3] = a / count;
      }
    }

    return new ImageData(newData, width, height);
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!selectiveBlur || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const scaleX = imageRef.current.naturalWidth / rect.width;
    const scaleY = imageRef.current.naturalHeight / rect.height;

    setBlurArea({
      x: x * scaleX - 50,
      y: y * scaleY - 50,
      width: 100,
      height: 100,
    });
  };

  const download = () => {
    if (!blurredImage) return;
    const a = document.createElement("a");
    a.href = blurredImage;
    a.download = `blurred-${blurRadius}px.png`;
    a.click();
    toast.success("Downloaded");
  };

  const clear = () => {
    if (originalImage) URL.revokeObjectURL(originalImage);
    setOriginalImage(null);
    setBlurredImage(null);
    setBlurRadius(5);
    setSelectiveBlur(false);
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
                      <Button onClick={download} disabled={!blurredImage}>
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
                        ref={imageRef}
                        src={originalImage}
                        alt="Original"
                        className="w-full rounded-lg cursor-crosshair"
                        onClick={handleImageClick}
                      />
                    </div>
                    <div>
                      <Label className="block mb-2">Blurred</Label>
                      {blurredImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={blurredImage}
                          alt="Blurred"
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
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label>Blur Radius: {blurRadius}px</Label>
                  <Slider
                    value={[blurRadius]}
                    onValueChange={([v]) => setBlurRadius(v)}
                    min={1}
                    max={20}
                    step={1}
                    className="mt-2"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="selective"
                    checked={selectiveBlur}
                    onCheckedChange={setSelectiveBlur}
                  />
                  <Label htmlFor="selective">
                    Selective Blur (click on image to select area)
                  </Label>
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
