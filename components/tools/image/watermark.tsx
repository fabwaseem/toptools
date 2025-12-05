"use client";

import { useState, useRef } from "react";
import {
  Stamp,
  Upload,
  Download,
  Trash2,
  Type,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type WatermarkType = "text" | "image";

export function ImageWatermark() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [watermarkType, setWatermarkType] = useState<WatermarkType>("text");
  const [watermarkText, setWatermarkText] = useState("Watermark");
  const [watermarkImage, setWatermarkImage] = useState<string | null>(null);
  const [position, setPosition] = useState("bottom-right");
  const [opacity, setOpacity] = useState(50);
  const [fontSize, setFontSize] = useState(24);
  const [textColor, setTextColor] = useState("#ffffff");
  const [scale, setScale] = useState(20);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const watermarkInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);
  };

  const handleWatermarkImageSelect = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const url = URL.createObjectURL(file);
    setWatermarkImage(url);
  };

  const applyWatermark = () => {
    if (!imageUrl) {
      toast.error("Upload an image first");
      return;
    }

    if (watermarkType === "text" && !watermarkText.trim()) {
      toast.error("Enter watermark text");
      return;
    }

    if (watermarkType === "image" && !watermarkImage) {
      toast.error("Upload a watermark image");
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      if (watermarkType === "text") {
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.fillStyle = textColor;
        ctx.globalAlpha = opacity / 100;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const [x, y] = getPosition(canvas.width, canvas.height);
        ctx.fillText(watermarkText, x, y);
      } else {
        const watermarkImg = new Image();
        watermarkImg.crossOrigin = "anonymous";
        watermarkImg.onload = () => {
          const wmWidth = (canvas.width * scale) / 100;
          const wmHeight = (watermarkImg.height * wmWidth) / watermarkImg.width;
          const [x, y] = getPosition(
            canvas.width,
            canvas.height,
            wmWidth,
            wmHeight
          );

          ctx.globalAlpha = opacity / 100;
          ctx.drawImage(
            watermarkImg,
            x - wmWidth / 2,
            y - wmHeight / 2,
            wmWidth,
            wmHeight
          );
          ctx.globalAlpha = 1;

          downloadWatermarked();
        };
        watermarkImg.src = watermarkImage!;
        return;
      }

      downloadWatermarked();
    };
    img.src = imageUrl;
  };

  const getPosition = (
    imgWidth: number,
    imgHeight: number,
    wmWidth: number = 0,
    wmHeight: number = 0
  ): [number, number] => {
    const margin = 20;
    switch (position) {
      case "top-left":
        return [margin + wmWidth / 2, margin + wmHeight / 2];
      case "top-center":
        return [imgWidth / 2, margin + wmHeight / 2];
      case "top-right":
        return [imgWidth - margin - wmWidth / 2, margin + wmHeight / 2];
      case "center-left":
        return [margin + wmWidth / 2, imgHeight / 2];
      case "center":
        return [imgWidth / 2, imgHeight / 2];
      case "center-right":
        return [imgWidth - margin - wmWidth / 2, imgHeight / 2];
      case "bottom-left":
        return [margin + wmWidth / 2, imgHeight - margin - wmHeight / 2];
      case "bottom-center":
        return [imgWidth / 2, imgHeight - margin - wmHeight / 2];
      case "bottom-right":
        return [
          imgWidth - margin - wmWidth / 2,
          imgHeight - margin - wmHeight / 2,
        ];
      default:
        return [imgWidth / 2, imgHeight / 2];
    }
  };

  const downloadWatermarked = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "watermarked-image.png";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded");
    });
  };

  const clear = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    if (watermarkImage) URL.revokeObjectURL(watermarkImage);
    setImageUrl(null);
    setWatermarkImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (watermarkInputRef.current) watermarkInputRef.current.value = "";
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
                onChange={handleImageSelect}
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
                    PNG, JPG, WebP supported
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Image Preview</Label>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full rounded-lg"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Watermark Options */}
          {imageUrl && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <Tabs
                  value={watermarkType}
                  onValueChange={(v) => setWatermarkType(v as WatermarkType)}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text">
                      <Type className="h-4 w-4 mr-2" />
                      Text Watermark
                    </TabsTrigger>
                    <TabsTrigger value="image">
                      <ImageIcon className="h-4 w-4 mr-2" />
                      Image Watermark
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="text" className="space-y-4 mt-4">
                    <div>
                      <Label htmlFor="text">Watermark Text</Label>
                      <Input
                        id="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        placeholder="Enter watermark text"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Font Size: {fontSize}px</Label>
                      <Slider
                        value={[fontSize]}
                        onValueChange={([v]) => setFontSize(v)}
                        min={12}
                        max={72}
                        step={2}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="textColor">Text Color</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          type="color"
                          id="textColor"
                          value={textColor}
                          onChange={(e) => setTextColor(e.target.value)}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={textColor}
                          onChange={(e) => setTextColor(e.target.value)}
                          className="flex-1 font-mono"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="image" className="space-y-4 mt-4">
                    <input
                      ref={watermarkInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleWatermarkImageSelect}
                      className="hidden"
                    />

                    {!watermarkImage ? (
                      <div
                        onClick={() => watermarkInputRef.current?.click()}
                        className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                      >
                        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm">Upload watermark image</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label>Watermark Image</Label>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={watermarkImage}
                          alt="Watermark"
                          className="w-32 h-32 object-contain rounded border"
                        />
                      </div>
                    )}
                    <div>
                      <Label>Scale: {scale}%</Label>
                      <Slider
                        value={[scale]}
                        onValueChange={([v]) => setScale(v)}
                        min={5}
                        max={50}
                        step={5}
                        className="mt-2"
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div>
                  <Label>Position</Label>
                  <Select value={position} onValueChange={setPosition}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="top-left">Top Left</SelectItem>
                      <SelectItem value="top-center">Top Center</SelectItem>
                      <SelectItem value="top-right">Top Right</SelectItem>
                      <SelectItem value="center-left">Center Left</SelectItem>
                      <SelectItem value="center">Center</SelectItem>
                      <SelectItem value="center-right">Center Right</SelectItem>
                      <SelectItem value="bottom-left">Bottom Left</SelectItem>
                      <SelectItem value="bottom-center">
                        Bottom Center
                      </SelectItem>
                      <SelectItem value="bottom-right">Bottom Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Opacity: {opacity}%</Label>
                  <Slider
                    value={[opacity]}
                    onValueChange={([v]) => setOpacity(v)}
                    min={10}
                    max={100}
                    step={5}
                    className="mt-2"
                  />
                </div>

                <Button onClick={applyWatermark} className="w-full">
                  <Stamp className="h-4 w-4 mr-2" />
                  Apply Watermark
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
