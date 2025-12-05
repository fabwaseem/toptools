"use client";

import { useState, useRef } from "react";
import { ImageIcon, Upload, Download, Trash2, Sliders } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type GrayscaleMethod =
  | "luminosity"
  | "average"
  | "lightness"
  | "red"
  | "green"
  | "blue";

const METHODS: { value: GrayscaleMethod; label: string; desc: string }[] = [
  {
    value: "luminosity",
    label: "Luminosity",
    desc: "Natural looking (recommended)",
  },
  { value: "average", label: "Average", desc: "Equal weight to RGB" },
  { value: "lightness", label: "Lightness", desc: "Min/max RGB average" },
  { value: "red", label: "Red Channel", desc: "Only red values" },
  { value: "green", label: "Green Channel", desc: "Only green values" },
  { value: "blue", label: "Blue Channel", desc: "Only blue values" },
];

export function ImageGrayscale() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [grayscaleImage, setGrayscaleImage] = useState<string | null>(null);
  const [method, setMethod] = useState<GrayscaleMethod>("luminosity");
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
        convertToGrayscale(event.target?.result as string, method);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const convertToGrayscale = (
    imageSrc: string,
    currentMethod: GrayscaleMethod
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        let gray: number;
        switch (currentMethod) {
          case "luminosity":
            gray = r * 0.299 + g * 0.587 + b * 0.114;
            break;
          case "average":
            gray = (r + g + b) / 3;
            break;
          case "lightness":
            gray = (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
            break;
          case "red":
            gray = r;
            break;
          case "green":
            gray = g;
            break;
          case "blue":
            gray = b;
            break;
          default:
            gray = r * 0.299 + g * 0.587 + b * 0.114;
        }

        data[i] = gray;
        data[i + 1] = gray;
        data[i + 2] = gray;
      }

      ctx.putImageData(imageData, 0, 0);
      setGrayscaleImage(canvas.toDataURL("image/png"));
    };
    img.src = imageSrc;
  };

  const handleMethodChange = (value: GrayscaleMethod) => {
    setMethod(value);
    if (originalImage) {
      convertToGrayscale(originalImage, value);
    }
  };

  const download = () => {
    if (!grayscaleImage) return;
    const a = document.createElement("a");
    a.href = grayscaleImage;
    a.download = `grayscale-${method}.png`;
    a.click();
    toast.success("Downloaded");
  };

  const clear = () => {
    setOriginalImage(null);
    setGrayscaleImage(null);
    setMethod("luminosity");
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

                  {/* Method Selection */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Sliders className="h-4 w-4" />
                      <Label>Conversion Method</Label>
                    </div>
                    <Select value={method} onValueChange={handleMethodChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {METHODS.map((m) => (
                          <SelectItem key={m.value} value={m.value}>
                            <div>
                              <span className="font-medium">{m.label}</span>
                              <span className="text-xs text-muted-foreground ml-2">
                                - {m.desc}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                      <Label className="block mb-2">Grayscale ({method})</Label>
                      {grayscaleImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={grayscaleImage}
                          alt="Grayscale"
                          className="w-full rounded-lg"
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

          {/* Method Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">About Methods</p>
              <ul className="space-y-1">
                <li>
                  <strong>Luminosity:</strong> Uses human perception weights
                  (most natural)
                </li>
                <li>
                  <strong>Average:</strong> Simple average of RGB values
                </li>
                <li>
                  <strong>Lightness:</strong> Average of lightest and darkest
                  channel
                </li>
                <li>
                  <strong>Channel:</strong> Uses only the specified color
                  channel
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
