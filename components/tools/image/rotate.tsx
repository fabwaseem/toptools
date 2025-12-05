"use client";

import { useState, useCallback, useRef } from "react";
import {
  RotateCw,
  Upload,
  Download,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export function ImageRotate() {
  const [image, setImage] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [fileName, setFileName] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
    };
    reader.readAsDataURL(file);
  };

  const rotate90 = (direction: "cw" | "ccw") => {
    setRotation((prev) => {
      const delta = direction === "cw" ? 90 : -90;
      return (prev + delta + 360) % 360;
    });
  };

  const downloadImage = useCallback(() => {
    if (!image || !canvasRef.current) return;

    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;

      // Calculate dimensions after rotation
      const isRotated90 = rotation % 180 !== 0;
      const width = isRotated90 ? img.height : img.width;
      const height = isRotated90 ? img.width : img.height;

      canvas.width = width;
      canvas.height = height;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Move to center
      ctx.translate(width / 2, height / 2);

      // Apply rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // Apply flip
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

      // Draw image centered
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      // Download
      const link = document.createElement("a");
      const ext = fileName.split(".").pop() || "png";
      link.download = fileName.replace(/\.[^.]+$/, "") + "-rotated." + ext;
      link.href = canvas.toDataURL(`image/${ext === "jpg" ? "jpeg" : ext}`);
      link.click();

      toast.success("Image downloaded");
    };
    img.src = image;
  }, [image, rotation, flipH, flipV, fileName]);

  const reset = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
  };

  const clear = () => {
    setImage(null);
    setFileName("");
    reset();
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload Area */}
          {!image ? (
            <Card>
              <CardContent className="p-6">
                <div
                  className="border-2 border-dashed rounded-xl p-12 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() =>
                    document.getElementById("image-input")?.click()
                  }
                >
                  <input
                    type="file"
                    id="image-input"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg font-medium mb-1">
                    Click to upload an image
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports PNG, JPG, WebP, GIF
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Preview */}
              <Card>
                <CardContent className="p-6">
                  <div className="relative flex items-center justify-center min-h-[300px] bg-[url('/grid.svg')] bg-center rounded-lg overflow-hidden">
                    <img
                      src={image}
                      alt="Preview"
                      className="max-w-full max-h-[400px] object-contain transition-transform duration-200"
                      style={{
                        transform: `rotate(${rotation}deg) scaleX(${
                          flipH ? -1 : 1
                        }) scaleY(${flipV ? -1 : 1})`,
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Controls */}
              <Card>
                <CardContent className="p-6 space-y-6">
                  {/* Quick Rotate */}
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button variant="outline" onClick={() => rotate90("ccw")}>
                      <RotateCcw className="h-4 w-4 mr-2" />
                      -90°
                    </Button>
                    <Button variant="outline" onClick={() => rotate90("cw")}>
                      <RotateCw className="h-4 w-4 mr-2" />
                      +90°
                    </Button>
                    <Button
                      variant={flipH ? "secondary" : "outline"}
                      onClick={() => setFlipH(!flipH)}
                    >
                      <FlipHorizontal className="h-4 w-4 mr-2" />
                      Flip H
                    </Button>
                    <Button
                      variant={flipV ? "secondary" : "outline"}
                      onClick={() => setFlipV(!flipV)}
                    >
                      <FlipVertical className="h-4 w-4 mr-2" />
                      Flip V
                    </Button>
                  </div>

                  {/* Custom Rotation */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Custom Rotation</Label>
                      <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded">
                        {rotation}°
                      </span>
                    </div>
                    <Slider
                      value={[rotation]}
                      onValueChange={(v) => setRotation(v[0])}
                      min={0}
                      max={360}
                      step={1}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>0°</span>
                      <span>90°</span>
                      <span>180°</span>
                      <span>270°</span>
                      <span>360°</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 pt-4 border-t">
                    <Button onClick={downloadImage} className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button variant="outline" onClick={reset}>
                      Reset
                    </Button>
                    <Button variant="outline" onClick={clear}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Hidden canvas for processing */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
}
