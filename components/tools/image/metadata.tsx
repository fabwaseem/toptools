"use client";

import { useState, useRef } from "react";
import { Info, Upload, Trash2, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface Metadata {
  name: string;
  value: string;
}

export function ImageMetadata() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<Metadata[]>([]);
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    size: number;
    type: string;
    lastModified: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);

    // Basic file info
    setFileInfo({
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
    });

    // Extract image dimensions
    const img = new Image();
    img.onload = () => {
      const meta: Metadata[] = [
        { name: "File Name", value: file.name },
        { name: "File Size", value: formatBytes(file.size) },
        { name: "File Type", value: file.type },
        { name: "Dimensions", value: `${img.width} × ${img.height} pixels` },
        { name: "Width", value: `${img.width} px` },
        { name: "Height", value: `${img.height} px` },
        { name: "Aspect Ratio", value: (img.width / img.height).toFixed(2) },
        {
          name: "Last Modified",
          value: new Date(file.lastModified).toLocaleString(),
        },
      ];

      // Try to extract EXIF data (basic attempt)
      extractExifData(file, meta);
      setMetadata(meta);
    };
    img.src = url;
  };

  const extractExifData = async (file: File, meta: Metadata[]) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const view = new DataView(arrayBuffer);

      // Check for JPEG EXIF
      if (
        file.type === "image/jpeg" ||
        file.name.toLowerCase().endsWith(".jpg") ||
        file.name.toLowerCase().endsWith(".jpeg")
      ) {
        // Look for EXIF header (0xFFE1)
        for (let i = 0; i < view.byteLength - 4; i++) {
          if (view.getUint16(i) === 0xffe1) {
            const exifLength = view.getUint16(i + 2);
            if (exifLength > 0) {
              meta.push({
                name: "EXIF Data",
                value: "Present (detailed extraction requires EXIF library)",
              });
            }
            break;
          }
        }
      }
    } catch (error) {
      // Silent fail for EXIF extraction
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const copyMetadata = async () => {
    const text = metadata.map((m) => `${m.name}: ${m.value}`).join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("Metadata copied");
  };

  const clear = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setMetadata([]);
    setFileInfo(null);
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
                    View metadata and EXIF information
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

          {/* Metadata */}
          {metadata.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Image Metadata</CardTitle>
                  <Button variant="ghost" size="sm" onClick={copyMetadata}>
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {metadata.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between py-2 border-b last:border-0"
                    >
                      <span className="font-medium text-sm">{item.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Note</p>
              <p>
                Basic metadata extraction is shown. For detailed EXIF data
                (camera settings, GPS coordinates, etc.), a dedicated EXIF
                parsing library would be required. This tool displays file
                information and image dimensions.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
