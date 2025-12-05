"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  Trash2,
  Image as ImageIcon,
  Loader2,
  Lock,
  Unlock,
  Maximize2,
  Info,
  Percent,
  Move,
  ZoomIn,
  Settings,
  FileImage,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
interface ResizedImage {
  id: string;
  file: File;
  originalWidth: number;
  originalHeight: number;
  originalSize: number;
  newWidth: number;
  newHeight: number;
  newSize: number;
  resizedBlob: Blob | null;
  preview: string;
  resizedPreview: string | null;
  status: "pending" | "processing" | "done" | "error";
}

type ResizeMode = "fit" | "fill" | "stretch";
type ResizeUnit = "pixels" | "percentage";
type OutputFormat = "original" | "png" | "jpeg" | "webp";

const presets = [
  { name: "Custom", width: 0, height: 0 },
  { name: "HD (1280x720)", width: 1280, height: 720 },
  { name: "Full HD (1920x1080)", width: 1920, height: 1080 },
  { name: "4K (3840x2160)", width: 3840, height: 2160 },
  { name: "Instagram Post (1080x1080)", width: 1080, height: 1080 },
  { name: "Instagram Story (1080x1920)", width: 1080, height: 1920 },
  { name: "Twitter Header (1500x500)", width: 1500, height: 500 },
  { name: "Twitter Post (1200x675)", width: 1200, height: 675 },
  { name: "Facebook Cover (820x312)", width: 820, height: 312 },
  { name: "Facebook Post (1200x630)", width: 1200, height: 630 },
  { name: "LinkedIn Post (1200x627)", width: 1200, height: 627 },
  { name: "YouTube Thumbnail (1280x720)", width: 1280, height: 720 },
  { name: "Pinterest Pin (1000x1500)", width: 1000, height: 1500 },
  { name: "Square (1024x1024)", width: 1024, height: 1024 },
  { name: "Portrait (1080x1350)", width: 1080, height: 1350 },
  { name: "Landscape (1920x1080)", width: 1920, height: 1080 },
];

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

export function ImageResizer() {
  const [images, setImages] = useState<ResizedImage[]>([]);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [percentage, setPercentage] = useState(100);
  const [resizeMode, setResizeMode] = useState<ResizeMode>("fit");
  const [resizeUnit, setResizeUnit] = useState<ResizeUnit>("pixels");
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [quality, setQuality] = useState(92);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("original");
  const [smoothResize, setSmoothResize] = useState(true);
  const [selectedPreset, setSelectedPreset] = useState("Custom");
  const [isDragging, setIsDragging] = useState(false);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const aspectRatioRef = useRef<number>(1);

  const calculateDimensions = useCallback(
    (originalWidth: number, originalHeight: number) => {
      if (resizeUnit === "percentage") {
        const scale = percentage / 100;
        return {
          width: Math.round(originalWidth * scale),
          height: Math.round(originalHeight * scale),
        };
      }
      return { width, height };
    },
    [width, height, percentage, resizeUnit]
  );

  const resizeImage = useCallback(
    async (image: ResizedImage): Promise<ResizedImage> => {
      return new Promise((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          const { width: targetWidth, height: targetHeight } =
            calculateDimensions(image.originalWidth, image.originalHeight);

          if (targetWidth <= 0 || targetHeight <= 0) {
            resolve({ ...image, status: "error" });
            return;
          }

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d", {
            willReadFrequently: false,
            alpha: true,
          });

          if (!ctx) {
            resolve({ ...image, status: "error" });
            return;
          }

          // Set canvas size based on resize mode
          let drawWidth = targetWidth;
          let drawHeight = targetHeight;
          let sourceX = 0;
          let sourceY = 0;
          let sourceWidth = image.originalWidth;
          let sourceHeight = image.originalHeight;

          if (resizeMode === "fit") {
            // Fit: maintain aspect ratio, fit within bounds
            const scale = Math.min(
              targetWidth / image.originalWidth,
              targetHeight / image.originalHeight
            );
            drawWidth = Math.round(image.originalWidth * scale);
            drawHeight = Math.round(image.originalHeight * scale);
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            // Center the image
            const offsetX = (targetWidth - drawWidth) / 2;
            const offsetY = (targetHeight - drawHeight) / 2;
            sourceX = offsetX;
            sourceY = offsetY;
          } else if (resizeMode === "fill") {
            // Fill: maintain aspect ratio, fill entire bounds (may crop)
            const scale = Math.max(
              targetWidth / image.originalWidth,
              targetHeight / image.originalHeight
            );
            const scaledWidth = image.originalWidth * scale;
            const scaledHeight = image.originalHeight * scale;
            sourceX = (scaledWidth - targetWidth) / 2 / scale;
            sourceY = (scaledHeight - targetHeight) / 2 / scale;
            sourceWidth = targetWidth / scale;
            sourceHeight = targetHeight / scale;
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            drawWidth = targetWidth;
            drawHeight = targetHeight;
          } else {
            // Stretch: ignore aspect ratio
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            drawWidth = targetWidth;
            drawHeight = targetHeight;
          }

          // Enable image smoothing for better quality
          ctx.imageSmoothingEnabled = smoothResize;
          ctx.imageSmoothingQuality = smoothResize ? "high" : "low";

          // Fill background for fit mode
          if (resizeMode === "fit") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          // Draw the image
          ctx.drawImage(
            img,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            resizeMode === "fit" ? sourceX : 0,
            resizeMode === "fit" ? sourceY : 0,
            drawWidth,
            drawHeight
          );

          // Determine output format
          let mimeType = image.file.type || "image/png";
          if (outputFormat !== "original") {
            mimeType = `image/${outputFormat}`;
          }

          const qualityValue =
            mimeType.includes("jpeg") || mimeType.includes("webp")
              ? quality / 100
              : undefined;

          canvas.toBlob(
            (blob) => {
              if (blob) {
                const resizedPreview = URL.createObjectURL(blob);
                resolve({
                  ...image,
                  resizedBlob: blob,
                  newWidth: targetWidth,
                  newHeight: targetHeight,
                  newSize: blob.size,
                  resizedPreview,
                  status: "done",
                });
              } else {
                resolve({ ...image, status: "error" });
              }
            },
            mimeType,
            qualityValue
          );
        };

        img.onerror = () => {
          resolve({ ...image, status: "error" });
        };

        img.src = image.preview;
      });
    },
    [calculateDimensions, resizeMode, smoothResize, outputFormat, quality]
  );

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );

    if (imageFiles.length === 0) {
      toast.error("Please select valid image files");
      return;
    }

    const newImages: ResizedImage[] = await Promise.all(
      imageFiles.map(async (file) => {
        return new Promise<ResizedImage>((resolve) => {
          const img = new window.Image();
          img.onload = () => {
            if (images.length === 0) {
              aspectRatioRef.current = img.width / img.height;
              if (resizeUnit === "pixels") {
                setWidth(img.width);
                setHeight(img.height);
              } else {
                setPercentage(100);
              }
            }
            resolve({
              id: Math.random().toString(36).substring(7),
              file,
              originalWidth: img.width,
              originalHeight: img.height,
              originalSize: file.size,
              newWidth: 0,
              newHeight: 0,
              newSize: 0,
              resizedBlob: null,
              preview: URL.createObjectURL(file),
              resizedPreview: null,
              status: "pending",
            });
          };
          img.src = URL.createObjectURL(file);
        });
      })
    );

    setImages((prev) => [...prev, ...newImages]);
    toast.success(`${imageFiles.length} image(s) added`);
  }, []);

  const processImages = useCallback(async () => {
    const pendingImages = images.filter(
      (img) => img.status === "pending" || img.status === "done"
    );

    for (const image of pendingImages) {
      setImages((prev) =>
        prev.map((img) =>
          img.id === image.id ? { ...img, status: "processing" } : img
        )
      );

      const resized = await resizeImage(image);

      setImages((prev) =>
        prev.map((img) => (img.id === image.id ? resized : img))
      );
    }

    toast.success("Images resized successfully");
  }, [images, resizeImage]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleWidthChange = (value: string) => {
    const newWidth = parseInt(value) || 0;
    setWidth(newWidth);
    if (
      maintainAspectRatio &&
      aspectRatioRef.current &&
      resizeMode !== "stretch"
    ) {
      setHeight(Math.round(newWidth / aspectRatioRef.current));
    }
    setSelectedPreset("Custom");
  };

  const handleHeightChange = (value: string) => {
    const newHeight = parseInt(value) || 0;
    setHeight(newHeight);
    if (
      maintainAspectRatio &&
      aspectRatioRef.current &&
      resizeMode !== "stretch"
    ) {
      setWidth(Math.round(newHeight * aspectRatioRef.current));
    }
    setSelectedPreset("Custom");
  };

  const handlePercentageChange = (value: number) => {
    setPercentage(value);
    setSelectedPreset("Custom");
  };

  // Update aspect ratio when first image is loaded
  useEffect(() => {
    if (images.length > 0 && !selectedImageId) {
      const firstImage = images[0];
      aspectRatioRef.current =
        firstImage.originalWidth / firstImage.originalHeight;
    } else if (selectedImageId) {
      const selectedImage = images.find((img) => img.id === selectedImageId);
      if (selectedImage) {
        aspectRatioRef.current =
          selectedImage.originalWidth / selectedImage.originalHeight;
      }
    }
  }, [images, selectedImageId]);

  const handlePresetChange = (presetName: string) => {
    setSelectedPreset(presetName);
    const preset = presets.find((p) => p.name === presetName);
    if (preset && preset.width > 0) {
      setWidth(preset.width);
      setHeight(preset.height);
    }
  };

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
    (image: ResizedImage) => {
      if (!image.resizedBlob) return;

      const url = URL.createObjectURL(image.resizedBlob);
      const a = document.createElement("a");
      a.href = url;
      const baseName = image.file.name.replace(/\.[^/.]+$/, "");
      let ext = image.file.name.split(".").pop() || "png";
      if (outputFormat !== "original") {
        ext = outputFormat === "jpeg" ? "jpg" : outputFormat;
      }
      a.download = `${baseName}-${image.newWidth}x${image.newHeight}.${ext}`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Image downloaded");
    },
    [outputFormat]
  );

  const downloadAll = useCallback(() => {
    const completedImages = images.filter(
      (img) => img.status === "done" && img.resizedBlob
    );
    completedImages.forEach(downloadImage);
    toast.success(`Downloaded ${completedImages.length} image(s)`);
  }, [images, downloadImage]);

  const clearAll = useCallback(() => {
    images.forEach((img) => {
      URL.revokeObjectURL(img.preview);
      if (img.resizedPreview) {
        URL.revokeObjectURL(img.resizedPreview);
      }
    });
    setImages([]);
    setSelectedImageId(null);
  }, [images]);

  const selectedImage =
    images.find((img) => img.id === selectedImageId) || images[0];

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <div className="grid gap-8 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Resize Settings
                </CardTitle>
                <CardDescription>Configure resize options</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs
                  value={resizeUnit}
                  onValueChange={(v) => setResizeUnit(v as ResizeUnit)}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="pixels">Pixels</TabsTrigger>
                    <TabsTrigger value="percentage">Percentage</TabsTrigger>
                  </TabsList>

                  <TabsContent value="pixels" className="space-y-4 mt-4">
                    <div className="space-y-3">
                      <Label>Preset Sizes</Label>
                      <Select
                        value={selectedPreset}
                        onValueChange={handlePresetChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {presets.map((preset) => (
                            <SelectItem key={preset.name} value={preset.name}>
                              {preset.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Width (px)</Label>
                        <Input
                          type="number"
                          value={width}
                          onChange={(e) => handleWidthChange(e.target.value)}
                          min={1}
                          max={10000}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Height (px)</Label>
                        <Input
                          type="number"
                          value={height}
                          onChange={(e) => handleHeightChange(e.target.value)}
                          min={1}
                          max={10000}
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="percentage" className="space-y-4 mt-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Scale: {percentage}%</Label>
                        <Badge variant="outline">{percentage}%</Badge>
                      </div>
                      <Slider
                        value={[percentage]}
                        onValueChange={([v]) => handlePercentageChange(v)}
                        min={1}
                        max={500}
                        step={1}
                      />
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePercentageChange(50)}
                          className="flex-1"
                        >
                          50%
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePercentageChange(100)}
                          className="flex-1"
                        >
                          100%
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePercentageChange(200)}
                          className="flex-1"
                        >
                          200%
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-3">
                  <Label>Resize Mode</Label>
                  <Select
                    value={resizeMode}
                    onValueChange={(v) => setResizeMode(v as ResizeMode)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fit">
                        <div className="flex items-center gap-2">
                          <Move className="h-4 w-4" />
                          Fit (Maintain aspect, fit within bounds)
                        </div>
                      </SelectItem>
                      <SelectItem value="fill">
                        <div className="flex items-center gap-2">
                          <ZoomIn className="h-4 w-4" />
                          Fill (Maintain aspect, fill bounds)
                        </div>
                      </SelectItem>
                      <SelectItem value="stretch">
                        <div className="flex items-center gap-2">
                          <Maximize2 className="h-4 w-4" />
                          Stretch (Ignore aspect ratio)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    {maintainAspectRatio ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <Unlock className="h-4 w-4" />
                    )}
                    Lock Aspect Ratio
                  </Label>
                  <Switch
                    checked={maintainAspectRatio}
                    onCheckedChange={setMaintainAspectRatio}
                    disabled={resizeMode === "stretch"}
                  />
                </div>

                <div className="space-y-3 border-t pt-4">
                  <Label>Output Format</Label>
                  <Select
                    value={outputFormat}
                    onValueChange={(v) => setOutputFormat(v as OutputFormat)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="original">Original Format</SelectItem>
                      <SelectItem value="png">PNG</SelectItem>
                      <SelectItem value="jpeg">JPEG</SelectItem>
                      <SelectItem value="webp">WebP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(outputFormat === "jpeg" || outputFormat === "webp") && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Quality: {quality}%</Label>
                      <Badge variant="outline">{quality}%</Badge>
                    </div>
                    <Slider
                      value={[quality]}
                      onValueChange={([v]) => setQuality(v)}
                      min={1}
                      max={100}
                      step={1}
                    />
                  </div>
                )}

                <div className="flex items-center justify-between border-t pt-4">
                  <Label className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4" />
                    High Quality Resize
                  </Label>
                  <Switch
                    checked={smoothResize}
                    onCheckedChange={setSmoothResize}
                  />
                </div>

                {images.length > 0 && (
                  <Button onClick={processImages} className="w-full" size="lg">
                    <Maximize2 className="mr-2 h-4 w-4" />
                    Resize All Images ({images.length})
                  </Button>
                )}
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-6">
              <div
                onDrop={handleDrop}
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
                  "relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-300",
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
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-red-500 shadow-lg">
                    <Upload className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-medium">
                      Drop images here or click to upload
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Supports PNG, JPG, WebP, GIF
                    </p>
                  </div>
                </div>
              </div>

              {images.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">
                        Images ({images.length})
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {images.filter((img) => img.status === "done").length}{" "}
                        of {images.length} processed
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={clearAll}>
                        <Trash2 className="mr-1.5 h-4 w-4" />
                        Clear All
                      </Button>
                      <Button
                        size="sm"
                        onClick={downloadAll}
                        disabled={
                          images.filter((img) => img.status === "done")
                            .length === 0
                        }
                      >
                        <Download className="mr-1.5 h-4 w-4" />
                        Download All
                      </Button>
                    </div>
                  </div>

                  {selectedImage && (
                    <Card className="border-primary/20 bg-muted/30">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Info className="h-4 w-4" />
                          Selected Image Info
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-muted-foreground mb-1">
                              Original
                            </p>
                            <p className="font-mono">
                              {selectedImage.originalWidth} ×{" "}
                              {selectedImage.originalHeight}px
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatFileSize(selectedImage.originalSize)}
                            </p>
                          </div>
                          {selectedImage.status === "done" && (
                            <div>
                              <p className="text-muted-foreground mb-1">
                                Resized
                              </p>
                              <p className="font-mono text-emerald-600 dark:text-emerald-400">
                                {selectedImage.newWidth} ×{" "}
                                {selectedImage.newHeight}px
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(selectedImage.newSize)} (
                                {Math.round(
                                  ((selectedImage.originalSize -
                                    selectedImage.newSize) /
                                    selectedImage.originalSize) *
                                    100
                                )}
                                % smaller)
                              </p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    {images.map((image) => (
                      <Card
                        key={image.id}
                        className={cn(
                          "overflow-hidden transition-all cursor-pointer",
                          selectedImageId === image.id &&
                            "ring-2 ring-primary shadow-lg"
                        )}
                        onClick={() => setSelectedImageId(image.id)}
                      >
                        <div className="aspect-video relative bg-muted group">
                          <img
                            src={
                              image.status === "done" && image.resizedPreview
                                ? image.resizedPreview
                                : image.preview
                            }
                            alt={image.file.name}
                            className="h-full w-full object-contain"
                          />
                          {image.status === "processing" && (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                              <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                          )}
                          {image.status === "done" && (
                            <div className="absolute top-2 right-2">
                              <Badge className="bg-emerald-500 hover:bg-emerald-600">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Done
                              </Badge>
                            </div>
                          )}
                          {image.status === "error" && (
                            <div className="absolute top-2 right-2">
                              <Badge variant="destructive">
                                <XCircle className="h-3 w-3 mr-1" />
                                Error
                              </Badge>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                        </div>
                        <CardContent className="p-4">
                          <p className="truncate font-medium text-sm mb-2">
                            {image.file.name}
                          </p>
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <div className="flex items-center justify-between">
                              <span>Original:</span>
                              <span className="font-mono">
                                {image.originalWidth}×{image.originalHeight}
                              </span>
                            </div>
                            {image.status === "done" && (
                              <>
                                <div className="flex items-center justify-between">
                                  <span>Resized:</span>
                                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                    {image.newWidth}×{image.newHeight}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span>Size:</span>
                                  <span className="font-mono">
                                    {formatFileSize(image.originalSize)} →{" "}
                                    {formatFileSize(image.newSize)}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                          <div className="flex gap-2 mt-3">
                            {image.status === "done" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadImage(image);
                                }}
                                className="flex-1"
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Download
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(image.id);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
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
