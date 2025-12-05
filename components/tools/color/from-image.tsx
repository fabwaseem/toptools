"use client";

import { useState, useRef } from "react";
import { Image as ImageIcon, Upload, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function ExtractColorsfromImage() {
  const [file, setFile] = useState<File | null>(null);
  const [colors, setColors] = useState<Array<{ color: string; count: number }>>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type.startsWith("image/")) {
      setFile(selectedFile);
      extractColors(selectedFile);
    } else {
      toast.error("Please select an image file");
    }
  };

  const extractColors = (imageFile: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        const colorMap = new Map<string, number>();
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const hex = `#${[r, g, b].map((x) => {
            const hex = x.toString(16);
            return hex.length === 1 ? "0" + hex : hex;
          }).join("")}`;
          colorMap.set(hex, (colorMap.get(hex) || 0) + 1);
        }

        const sortedColors = Array.from(colorMap.entries())
          .map(([color, count]) => ({ color, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);

        setColors(sortedColors);
        toast.success(`Extracted ${sortedColors.length} colors`);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(imageFile);
  };

  const copyColor = async (color: string) => {
    try {
      await navigator.clipboard.writeText(color);
      setCopied(color);
      toast.success(`Copied ${color}`);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <ImageIcon className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Extract Colors from Image</h1>
            </div>
            <p className="text-muted-foreground mt-2">Extract dominant colors from images</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upload Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {file ? "Change Image" : "Select Image"}
                </Button>
                {file && (
                  <div className="mt-2">
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Preview"
                      className="max-w-full h-auto rounded border"
                      style={{ maxHeight: "400px" }}
                    />
                  </div>
                )}
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </CardContent>
          </Card>

          {colors.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Extracted Colors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {colors.map((item, index) => (
                    <div
                      key={index}
                      className="aspect-square rounded border cursor-pointer hover:scale-110 transition-transform relative group"
                      style={{ backgroundColor: item.color }}
                      onClick={() => copyColor(item.color)}
                    >
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/50 rounded">
                        {copied === item.color ? (
                          <Check className="h-4 w-4 text-white" />
                        ) : (
                          <Copy className="h-4 w-4 text-white" />
                        )}
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 text-center font-mono">
                        {item.color}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Color Extraction</AlertTitle>
            <AlertDescription>
              This tool extracts dominant colors from images using the Canvas API.
              Colors are sorted by frequency. Click on any color to copy its hex code.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
