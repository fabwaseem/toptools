"use client";

import { useState, useCallback, useRef } from "react";
import {
  Upload,
  Download,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Settings2,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { ToolHeader } from "@/components/tools/tool-header";
import { Minimize2 } from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

interface CompressedImage {
  id: string;
  file: File;
  originalSize: number;
  compressedSize: number;
  compressedBlob: Blob | null;
  preview: string;
  status: "pending" | "compressing" | "done" | "error";
  error?: string;
  width?: number;
  height?: number;
}

type OutputFormat = "original" | "jpeg" | "png" | "webp" | "avif";
type CompressionPreset = "low" | "medium" | "high" | "maximum";

export function ImageCompressorTool() {
  const [images, setImages] = useState<CompressedImage[]>([]);
  const [quality, setQuality] = useState(80);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("original");
  const [preset, setPreset] = useState<CompressionPreset | null>(null);
  const [stripMetadata, setStripMetadata] = useState(true);
  const [maxWidth, setMaxWidth] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [useBackend, setUseBackend] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateId = () => Math.random().toString(36).substring(2, 15);

  // Backend compression using Sharp
  const compressWithBackend = useCallback(
    async (imageItem: CompressedImage): Promise<CompressedImage> => {
      try {
        const formData = new FormData();
        formData.append("file", imageItem.file);
        formData.append("format", outputFormat);
        formData.append("stripMetadata", String(stripMetadata));

        if (preset) {
          formData.append("preset", preset);
        } else {
          formData.append("quality", String(quality));
        }

        if (maxWidth) {
          formData.append("maxWidth", String(maxWidth));
        }

        const response = await fetch(`${API_BASE_URL}/api/image/compress`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const error = await response.text();
          throw new Error(error || "Compression failed");
        }

        const compressedBlob = await response.blob();
        const originalSize = parseInt(
          response.headers.get("X-Original-Size") ||
            String(imageItem.originalSize),
          10
        );
        const compressedSize = parseInt(
          response.headers.get("X-Compressed-Size") ||
            String(compressedBlob.size),
          10
        );
        const width = parseInt(
          response.headers.get("X-Image-Width") || "0",
          10
        );
        const height = parseInt(
          response.headers.get("X-Image-Height") || "0",
          10
        );

        return {
          ...imageItem,
          originalSize,
          compressedSize,
          compressedBlob,
          width,
          height,
          status: "done",
        };
      } catch (error) {
        return {
          ...imageItem,
          status: "error",
          error: error instanceof Error ? error.message : "Compression failed",
        };
      }
    },
    [quality, outputFormat, preset, stripMetadata, maxWidth]
  );

  // Client-side compression fallback
  const compressWithCanvas = useCallback(
    async (imageItem: CompressedImage): Promise<CompressedImage> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          let targetWidth = img.width;
          let targetHeight = img.height;

          if (maxWidth && img.width > maxWidth) {
            const ratio = maxWidth / img.width;
            targetWidth = maxWidth;
            targetHeight = Math.round(img.height * ratio);
          }

          canvas.width = targetWidth;
          canvas.height = targetHeight;

          ctx?.drawImage(img, 0, 0, targetWidth, targetHeight);

          let mimeType = imageItem.file.type;
          if (outputFormat !== "original") {
            mimeType = `image/${
              outputFormat === "avif" ? "webp" : outputFormat
            }`;
          }

          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve({
                  ...imageItem,
                  compressedSize: blob.size,
                  compressedBlob: blob,
                  width: targetWidth,
                  height: targetHeight,
                  status: "done",
                });
              } else {
                resolve({
                  ...imageItem,
                  status: "error",
                  error: "Failed to compress image",
                });
              }
            },
            mimeType,
            quality / 100
          );
        };

        img.onerror = () => {
          resolve({
            ...imageItem,
            status: "error",
            error: "Failed to load image",
          });
        };

        img.src = imageItem.preview;
      });
    },
    [quality, outputFormat, maxWidth]
  );

  const compressImage = useCallback(
    async (imageItem: CompressedImage): Promise<CompressedImage> => {
      if (useBackend) {
        return compressWithBackend(imageItem);
      }
      return compressWithCanvas(imageItem);
    },
    [useBackend, compressWithBackend, compressWithCanvas]
  );

  const handleFiles = useCallback(
    async (files: FileList) => {
      const imageFiles = Array.from(files).filter((file) =>
        file.type.startsWith("image/")
      );

      if (imageFiles.length === 0) {
        toast.error("Please select valid image files");
        return;
      }

      const newImages: CompressedImage[] = imageFiles.map((file) => ({
        id: generateId(),
        file,
        originalSize: file.size,
        compressedSize: 0,
        compressedBlob: null,
        preview: URL.createObjectURL(file),
        status: "pending" as const,
      }));

      setImages((prev) => [...prev, ...newImages]);

      // Compress all images
      for (const img of newImages) {
        setImages((prev) =>
          prev.map((i) =>
            i.id === img.id ? { ...i, status: "compressing" } : i
          )
        );

        const compressed = await compressImage(img);

        setImages((prev) =>
          prev.map((i) => (i.id === img.id ? compressed : i))
        );
      }

      toast.success(`${imageFiles.length} image(s) processed`);
    },
    [compressImage]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const removeImage = useCallback((id: string) => {
    setImages((prev) => {
      const img = prev.find((i) => i.id === id);
      if (img) {
        URL.revokeObjectURL(img.preview);
      }
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const downloadImage = useCallback(
    (img: CompressedImage) => {
      if (!img.compressedBlob) return;

      const url = URL.createObjectURL(img.compressedBlob);
      const a = document.createElement("a");
      a.href = url;

      let extension = img.file.name.split(".").pop() || "jpg";
      if (outputFormat !== "original") {
        extension = outputFormat;
      }

      const baseName = img.file.name.replace(/\.[^/.]+$/, "");
      a.download = `${baseName}-compressed.${extension}`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    [outputFormat]
  );

  const downloadAll = useCallback(() => {
    const completedImages = images.filter(
      (img) => img.status === "done" && img.compressedBlob
    );

    completedImages.forEach((img, index) => {
      setTimeout(() => downloadImage(img), index * 100);
    });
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

  const getSavingsPercentage = (original: number, compressed: number) => {
    if (original === 0) return 0;
    return Math.round(((original - compressed) / original) * 100);
  };

  const totalOriginalSize = images.reduce(
    (acc, img) => acc + img.originalSize,
    0
  );
  const totalCompressedSize = images.reduce(
    (acc, img) => acc + (img.compressedSize || 0),
    0
  );

  const recompressAll = useCallback(async () => {
    for (const img of images) {
      setImages((prev) =>
        prev.map((i) => (i.id === img.id ? { ...i, status: "compressing" } : i))
      );

      const compressed = await compressImage(img);

      setImages((prev) => prev.map((i) => (i.id === img.id ? compressed : i)));
    }

    toast.success("All images recompressed");
  }, [images, compressImage]);

  const presetDescriptions: Record<CompressionPreset, string> = {
    low: "Minimal compression, highest quality (~90%)",
    medium: "Balanced quality and size (~75%)",
    high: "High compression, good quality (~60%)",
    maximum: "Maximum compression (~40%)",
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Settings Panel */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Settings2 className="h-5 w-5" />
                  Settings
                </CardTitle>
                <CardDescription>
                  Adjust compression settings for your images
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Backend Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <Label htmlFor="use-backend">Advanced Mode</Label>
                  </div>
                  <Switch
                    id="use-backend"
                    checked={useBackend}
                    onCheckedChange={setUseBackend}
                  />
                </div>

                {useBackend && (
                  <p className="text-xs text-muted-foreground -mt-4">
                    Uses Sharp for better compression & AVIF support
                  </p>
                )}

                {/* Preset Selection */}
                <div className="space-y-3">
                  <Label>Compression Preset</Label>
                  <Select
                    value={preset || "custom"}
                    onValueChange={(value) =>
                      setPreset(
                        value === "custom" ? null : (value as CompressionPreset)
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select preset" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom Quality</SelectItem>
                      <SelectItem value="low">Low Compression</SelectItem>
                      <SelectItem value="medium">Medium Compression</SelectItem>
                      <SelectItem value="high">High Compression</SelectItem>
                      <SelectItem value="maximum">
                        Maximum Compression
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {preset && (
                    <p className="text-xs text-muted-foreground">
                      {presetDescriptions[preset]}
                    </p>
                  )}
                </div>

                {/* Quality Slider (only if no preset) */}
                {!preset && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Quality</Label>
                      <span className="text-sm font-medium">{quality}%</span>
                    </div>
                    <Slider
                      value={[quality]}
                      onValueChange={([value]) => setQuality(value)}
                      min={1}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                    <p className="text-xs text-muted-foreground">
                      Lower quality = smaller file size
                    </p>
                  </div>
                )}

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
                      <SelectItem value="original">
                        Keep Original Format
                      </SelectItem>
                      <SelectItem value="jpeg">JPEG</SelectItem>
                      <SelectItem value="png">PNG</SelectItem>
                      <SelectItem value="webp">WebP</SelectItem>
                      {useBackend && <SelectItem value="avif">AVIF</SelectItem>}
                    </SelectContent>
                  </Select>
                </div>

                {/* Max Width */}
                <div className="space-y-3">
                  <Label>Max Width (pixels)</Label>
                  <Select
                    value={maxWidth?.toString() || "none"}
                    onValueChange={(value) =>
                      setMaxWidth(value === "none" ? null : parseInt(value, 10))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="No resize" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No resize</SelectItem>
                      <SelectItem value="640">640px</SelectItem>
                      <SelectItem value="1280">1280px (HD)</SelectItem>
                      <SelectItem value="1920">1920px (Full HD)</SelectItem>
                      <SelectItem value="2560">2560px (2K)</SelectItem>
                      <SelectItem value="3840">3840px (4K)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Strip Metadata */}
                {useBackend && (
                  <div className="flex items-center justify-between">
                    <Label htmlFor="strip-metadata">Strip Metadata</Label>
                    <Switch
                      id="strip-metadata"
                      checked={stripMetadata}
                      onCheckedChange={setStripMetadata}
                    />
                  </div>
                )}

                {images.length > 0 && (
                  <>
                    <div className="border-t pt-4">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Original
                          </span>
                          <span className="font-medium">
                            {formatBytes(totalOriginalSize)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Compressed
                          </span>
                          <span className="font-medium">
                            {formatBytes(totalCompressedSize)}
                          </span>
                        </div>
                        <div className="flex justify-between text-emerald-500">
                          <span>Saved</span>
                          <span className="font-medium">
                            {getSavingsPercentage(
                              totalOriginalSize,
                              totalCompressedSize
                            )}
                            %
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={recompressAll}
                      >
                        Apply New Settings
                      </Button>
                      <Button className="w-full" onClick={downloadAll}>
                        <Download className="mr-2 h-4 w-4" />
                        Download All
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full text-destructive hover:text-destructive"
                        onClick={clearAll}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Clear All
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Upload and Preview Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* Upload Zone */}
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all",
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
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 shadow-lg shadow-rose-500/25">
                    <Upload className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-medium">
                      Drop images here or click to upload
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Supports JPG, PNG, WebP, GIF {useBackend && "& more"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Image List */}
              {images.length > 0 && (
                <div className="space-y-4">
                  {images.map((img) => (
                    <Card key={img.id} className="overflow-hidden">
                      <div className="flex items-center gap-4 p-4">
                        {/* Preview */}
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <img
                            src={img.preview}
                            alt={img.file.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        {/* Info */}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">
                            {img.file.name}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <span>{formatBytes(img.originalSize)}</span>
                            {img.status === "done" && (
                              <>
                                <span>→</span>
                                <span className="text-emerald-500">
                                  {formatBytes(img.compressedSize)}
                                </span>
                                <Badge
                                  variant="secondary"
                                  className="bg-emerald-500/10 text-emerald-500"
                                >
                                  -
                                  {getSavingsPercentage(
                                    img.originalSize,
                                    img.compressedSize
                                  )}
                                  %
                                </Badge>
                                {img.width && img.height && (
                                  <span className="text-xs">
                                    {img.width}×{img.height}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Status / Actions */}
                        <div className="flex items-center gap-2">
                          {img.status === "compressing" && (
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                          )}
                          {img.status === "done" && (
                            <>
                              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => downloadImage(img)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {img.status === "error" && (
                            <div className="flex items-center gap-2 text-destructive">
                              <AlertCircle className="h-5 w-5" />
                              <span className="text-sm">{img.error}</span>
                            </div>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => removeImage(img.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
