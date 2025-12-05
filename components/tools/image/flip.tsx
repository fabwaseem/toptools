"use client";

import { useState, useRef } from "react";
import {
  FlipHorizontal,
  Upload,
  Download,
  Trash2,
  FlipVertical,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export function ImageFlip() {
  const [image, setImage] = useState<string | null>(null);
  const [flippedImage, setFlippedImage] = useState<string | null>(null);
  const [flipDirection, setFlipDirection] = useState<"horizontal" | "vertical">(
    "horizontal"
  );
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setOriginalFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target?.result as string);
      setFlippedImage(null);
    };
    reader.readAsDataURL(file);
  };

  const flipImage = (direction: "horizontal" | "vertical") => {
    if (!image) return;

    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Apply flip transformation
      if (direction === "horizontal") {
        ctx.translate(img.width, 0);
        ctx.scale(-1, 1);
      } else {
        ctx.translate(0, img.height);
        ctx.scale(1, -1);
      }

      ctx.drawImage(img, 0, 0);

      const flipped = canvas.toDataURL("image/png");
      setFlippedImage(flipped);
      setFlipDirection(direction);
      toast.success(`Image flipped ${direction}ly`);
    };
    img.src = image;
  };

  const downloadImage = () => {
    if (!flippedImage) return;

    const a = document.createElement("a");
    a.href = flippedImage;
    const baseName = originalFile?.name.replace(/\.[^/.]+$/, "") || "image";
    a.download = `${baseName}-flipped-${flipDirection}.png`;
    a.click();
    toast.success("Image downloaded");
  };

  const clear = () => {
    setImage(null);
    setFlippedImage(null);
    setOriginalFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload Area */}
          <Card>
            <CardContent className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!image ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Upload an image</p>
                  <p className="text-sm text-muted-foreground">
                    Click to browse or drag and drop
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Flip Direction</Label>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      onClick={() => flipImage("horizontal")}
                      className="flex-1"
                    >
                      <FlipHorizontal className="h-4 w-4 mr-2" />
                      Flip Horizontal
                    </Button>
                    <Button
                      onClick={() => flipImage("vertical")}
                      className="flex-1"
                      variant="outline"
                    >
                      <FlipVertical className="h-4 w-4 mr-2" />
                      Flip Vertical
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Preview */}
          {image && (
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardContent className="p-4">
                  <Label className="block mb-2">Original</Label>
                  <div className="bg-muted rounded-lg p-4 flex items-center justify-center min-h-[300px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt="Original"
                      className="max-w-full max-h-[300px] object-contain"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label>Flipped</Label>
                    {flippedImage && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={downloadImage}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                    )}
                  </div>
                  <div className="bg-muted rounded-lg p-4 flex items-center justify-center min-h-[300px]">
                    {flippedImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={flippedImage}
                        alt="Flipped"
                        className="max-w-full max-h-[300px] object-contain"
                      />
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        Click a flip button to preview
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Hidden Canvas for Processing */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
}
