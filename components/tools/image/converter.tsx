"use client";

import { useState, useCallback, useRef } from "react";
import {
  Upload,
  Download,
  Trash2,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
interface ConvertedImage {
  id: string;
  file: File;
  originalFormat: string;
  convertedBlob: Blob | null;
  preview: string;
  status: "pending" | "converting" | "done" | "error";
}

type OutputFormat = "jpeg" | "png" | "webp" | "gif" | "bmp";

const formats: { value: OutputFormat; label: string; mime: string }[] = [
  { value: "jpeg", label: "JPEG", mime: "image/jpeg" },
  { value: "png", label: "PNG", mime: "image/png" },
  { value: "webp", label: "WebP", mime: "image/webp" },
  { value: "gif", label: "GIF", mime: "image/gif" },
  { value: "bmp", label: "BMP", mime: "image/bmp" },
];

export function ImageConverter() {
  const [images, setImages] = useState<ConvertedImage[]>([]);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("webp");
  const [quality, setQuality] = useState(90);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertImage = useCallback(
    async (image: ConvertedImage): Promise<ConvertedImage> => {
      return new Promise((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve({ ...image, status: "error" });
            return;
          }

          // For formats that don't support transparency, fill with white background
          if (outputFormat === "jpeg" || outputFormat === "bmp") {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          ctx.drawImage(img, 0, 0);

          const format = formats.find((f) => f.value === outputFormat);
          const mimeType = format?.mime || "image/png";

          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve({
                  ...image,
                  convertedBlob: blob,
                  status: "done",
                });
              } else {
                resolve({ ...image, status: "error" });
              }
            },
            mimeType,
            quality / 100
          );
        };

        img.onerror = () => {
          resolve({ ...image, status: "error" });
        };

        img.src = image.preview;
      });
    },
    [outputFormat, quality]
  );

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const imageFiles = Array.from(files).filter((file) =>
        file.type.startsWith("image/")
      );

      if (imageFiles.length === 0) {
        toast.error("Please select valid image files");
        return;
      }

      const newImages: ConvertedImage[] = imageFiles.map((file) => ({
        id: Math.random().toString(36).substring(7),
        file,
        originalFormat: file.type.split("/")[1]?.toUpperCase() || "Unknown",
        convertedBlob: null,
        preview: URL.createObjectURL(file),
        status: "pending" as const,
      }));

      setImages((prev) => [...prev, ...newImages]);

      // Convert images
      for (const image of newImages) {
        setImages((prev) =>
          prev.map((img) =>
            img.id === image.id ? { ...img, status: "converting" } : img
          )
        );

        const converted = await convertImage(image);

        setImages((prev) =>
          prev.map((img) => (img.id === image.id ? converted : img))
        );
      }

      toast.success(`${imageFiles.length} image(s) converted successfully`);
    },
    [convertImage]
  );

  const reconvertAll = useCallback(async () => {
    const imagesToConvert = images.filter(
      (img) => img.status === "done" || img.status === "pending"
    );

    for (const image of imagesToConvert) {
      setImages((prev) =>
        prev.map((img) =>
          img.id === image.id ? { ...img, status: "converting" } : img
        )
      );

      const converted = await convertImage(image);

      setImages((prev) =>
        prev.map((img) => (img.id === image.id ? converted : img))
      );
    }

    toast.success("Images reconverted with new settings");
  }, [images, convertImage]);

  const removeImage = useCallback((id: string) => {
    setImages((prev) => {
      const image = prev.find((img) => img.id === id);
      if (image) {
        URL.revokeObjectURL(image.preview);
      }
      return prev.filter((img) => img.id !== id);
    });
  }, []);

  const downloadImage = useCallback(
    (image: ConvertedImage) => {
      if (!image.convertedBlob) return;

      const url = URL.createObjectURL(image.convertedBlob);
      const a = document.createElement("a");
      a.href = url;
      const baseName = image.file.name.replace(/\.[^/.]+$/, "");
      a.download = `${baseName}.${outputFormat}`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    [outputFormat]
  );

  const downloadAll = useCallback(() => {
    const completedImages = images.filter(
      (img) => img.status === "done" && img.convertedBlob
    );
    completedImages.forEach(downloadImage);
    toast.success(`Downloaded ${completedImages.length} image(s)`);
  }, [images, downloadImage]);

  const clearAll = useCallback(() => {
    images.forEach((img) => URL.revokeObjectURL(img.preview));
    setImages([]);
  }, [images]);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <div className="grid gap-8 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-lg">Conversion Settings</CardTitle>
                <CardDescription>Select output format</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>Output Format</Label>
                  <Select
                    value={outputFormat}
                    onValueChange={(value) =>
                      setOutputFormat(value as OutputFormat)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {formats.map((format) => (
                        <SelectItem key={format.value} value={format.value}>
                          {format.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {(outputFormat === "jpeg" || outputFormat === "webp") && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Quality</Label>
                      <span className="text-sm font-medium">{quality}%</span>
                    </div>
                    <Slider
                      value={[quality]}
                      onValueChange={([value]) => setQuality(value)}
                      min={10}
                      max={100}
                      step={5}
                    />
                  </div>
                )}

                {images.length > 0 && (
                  <Button
                    onClick={reconvertAll}
                    variant="outline"
                    className="w-full"
                  >
                    Reconvert All
                  </Button>
                )}
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-6">
              <div
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFiles(e.dataTransfer.files);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) =>
                    e.target.files && handleFiles(e.target.files)
                  }
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 shadow-lg">
                    <Upload className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-medium">
                      Drop images here or click to upload
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Supports PNG, JPG, WebP, GIF, BMP
                    </p>
                  </div>
                </div>
              </div>

              {images.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Converted Images</h3>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={clearAll}>
                        <Trash2 className="mr-1.5 h-4 w-4" />
                        Clear All
                      </Button>
                      <Button size="sm" onClick={downloadAll}>
                        <Download className="mr-1.5 h-4 w-4" />
                        Download All
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {images.map((image) => (
                      <Card key={image.id}>
                        <div className="flex items-center gap-4 p-4">
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <img
                              src={image.preview}
                              alt={image.file.name}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">
                              {image.file.name}
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                              <Badge variant="outline" className="text-xs">
                                {image.originalFormat}
                              </Badge>
                              <ArrowRight className="h-3 w-3" />
                              {image.status === "converting" ? (
                                <span className="flex items-center gap-1">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  Converting...
                                </span>
                              ) : image.status === "done" ? (
                                <span className="flex items-center gap-1">
                                  <Badge className="bg-emerald-500/10 text-emerald-500 text-xs">
                                    {outputFormat.toUpperCase()}
                                  </Badge>
                                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                  {image.convertedBlob && (
                                    <span className="text-muted-foreground">
                                      ({formatBytes(image.convertedBlob.size)})
                                    </span>
                                  )}
                                </span>
                              ) : (
                                <span>Pending</span>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 gap-2">
                            {image.status === "done" && (
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => downloadImage(image)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeImage(image.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
