"use client";

import { useState, useRef } from "react";
import { Chrome, Upload, Download, Trash2 } from "lucide-react";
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

const ICO_SIZES = [16, 32, 48, 64, 128, 256];

export function IcoConverter() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<number[]>([16, 32, 48]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);
  };

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const createIco = () => {
    if (!imageUrl || selectedSizes.length === 0) {
      toast.error("Select at least one size");
      return;
    }

    toast.error(
      "ICO file creation requires server-side processing or a specialized library. This is a UI placeholder."
    );
    // Note: ICO file format is complex and requires proper encoding
    // For production, use a library like 'to-ico' or server-side processing
  };

  const download = () => {
    if (!imageUrl) return;
    toast.error("ICO download requires server-side processing");
  };

  const clear = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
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

          {/* Options */}
          {imageUrl && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label>Select ICO Sizes</Label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Choose which sizes to include in the ICO file
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {ICO_SIZES.map((size) => (
                      <Button
                        key={size}
                        variant={
                          selectedSizes.includes(size) ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => toggleSize(size)}
                        className="h-12"
                      >
                        {size}×{size}
                      </Button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={createIco}
                  className="w-full"
                  disabled={selectedSizes.length === 0}
                >
                  <Chrome className="h-4 w-4 mr-2" />
                  Create ICO File
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Note</p>
              <p>
                ICO file creation requires server-side processing or a
                specialized library like &apos;to-ico&apos;. This tool provides
                the UI framework. For production use, integrate a proper ICO
                encoding library or use a backend service.
              </p>
            </CardContent>
          </Card>

          {/* Hidden Canvas */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
}
