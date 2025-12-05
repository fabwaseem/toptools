"use client";

import { useState, useCallback, useRef } from "react";
import Cropper from "react-easy-crop";
import type { Area, Point } from "react-easy-crop";
import {
  Upload,
  Download,
  Image as ImageIcon,
  RotateCcw,
  Square,
  RectangleHorizontal,
  RectangleVertical,
  Crop,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Settings,
  Info,
  Grid3x3,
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
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
type OutputFormat = "original" | "png" | "jpeg" | "webp";

const aspectRatios = [
  { name: "Free", value: 0, icon: Square, description: "Custom dimensions" },
  { name: "1:1", value: 1, icon: Square, description: "Square" },
  {
    name: "16:9",
    value: 16 / 9,
    icon: RectangleHorizontal,
    description: "Widescreen",
  },
  {
    name: "9:16",
    value: 9 / 16,
    icon: RectangleVertical,
    description: "Portrait",
  },
  {
    name: "4:3",
    value: 4 / 3,
    icon: RectangleHorizontal,
    description: "Standard",
  },
  {
    name: "3:4",
    value: 3 / 4,
    icon: RectangleVertical,
    description: "Portrait",
  },
  {
    name: "3:2",
    value: 3 / 2,
    icon: RectangleHorizontal,
    description: "Photo",
  },
  {
    name: "2:3",
    value: 2 / 3,
    icon: RectangleVertical,
    description: "Portrait",
  },
  {
    name: "21:9",
    value: 21 / 9,
    icon: RectangleHorizontal,
    description: "Ultrawide",
  },
  {
    name: "5:4",
    value: 5 / 4,
    icon: RectangleHorizontal,
    description: "Large format",
  },
  {
    name: "4:5",
    value: 4 / 5,
    icon: RectangleVertical,
    description: "Instagram",
  },
];

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.src = url;
  });

const getCroppedImg = async (
  imageSrc: string,
  pixelCrop: Area
): Promise<Blob> => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("No 2d context");
  }

  // Set canvas size to crop area
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  // Draw the cropped portion of the image
  // Note: react-easy-crop handles rotation internally, so pixelCrop already accounts for rotation
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Canvas is empty"));
      }
    }, "image/png");
  });
};

export function ImageCropper() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [originalSize, setOriginalSize] = useState(0);
  const [originalDimensions, setOriginalDimensions] = useState({
    width: 0,
    height: 0,
  });
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const [customWidth, setCustomWidth] = useState(0);
  const [customHeight, setCustomHeight] = useState(0);
  const [useCustomDimensions, setUseCustomDimensions] = useState(false);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [croppedSize, setCroppedSize] = useState(0);
  const [croppedDimensions, setCroppedDimensions] = useState({
    width: 0,
    height: 0,
  });
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("original");
  const [quality, setQuality] = useState(92);
  const [showGrid, setShowGrid] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onCropComplete = useCallback(
    (croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleFileChange = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    setOriginalFile(file);
    setFileName(file.name);
    setOriginalSize(file.size);
    setCroppedImage(null);
    setRotation(0);
    setFlipHorizontal(false);
    setFlipVertical(false);
    setZoom(1);
    setAspect(undefined);
    setUseCustomDimensions(false);

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        setOriginalDimensions({ width: img.width, height: img.height });
        setImageSrc(e.target?.result as string);
        setCroppedImage(null);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleAspectRatioChange = (value: number) => {
    setAspect(value === 0 ? undefined : value);
    setUseCustomDimensions(false);
  };

  const handleCustomDimensions = () => {
    if (customWidth > 0 && customHeight > 0) {
      setAspect(customWidth / customHeight);
      setUseCustomDimensions(true);
    }
  };

  const onCrop = useCallback(async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    setIsProcessing(true);
    try {
      // Get the cropped image (react-easy-crop handles rotation)
      const blob = await getCroppedImg(imageSrc, croppedAreaPixels);

      // Apply flips and format conversion
      let mimeType = originalFile?.type || "image/png";
      if (outputFormat !== "original") {
        mimeType = `image/${outputFormat}`;
      }

      const qualityValue =
        mimeType.includes("jpeg") || mimeType.includes("webp")
          ? quality / 100
          : undefined;

      // Convert blob to canvas for flips and format conversion
      const img = await createImage(URL.createObjectURL(blob));
      const canvas = document.createElement("canvas");
      canvas.width = croppedAreaPixels.width;
      canvas.height = croppedAreaPixels.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No context");

      // Apply flips
      if (flipHorizontal || flipVertical) {
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        if (flipHorizontal) {
          ctx.scale(-1, 1);
        }
        if (flipVertical) {
          ctx.scale(1, -1);
        }
        ctx.drawImage(img, -canvas.width / 2, -canvas.height / 2);
        ctx.restore();
      } else {
        ctx.drawImage(img, 0, 0);
      }

      canvas.toBlob(
        (finalBlob) => {
          if (finalBlob) {
            const dataUrl = URL.createObjectURL(finalBlob);
            setCroppedImage(dataUrl);
            setCroppedSize(finalBlob.size);
            setCroppedDimensions({
              width: croppedAreaPixels.width,
              height: croppedAreaPixels.height,
            });
            toast.success("Image cropped successfully!");
          } else {
            toast.error("Failed to crop image");
          }
          setIsProcessing(false);
        },
        mimeType,
        qualityValue
      );
    } catch (error) {
      console.error("Error cropping image:", error);
      toast.error("Failed to crop image");
      setIsProcessing(false);
    }
  }, [
    imageSrc,
    croppedAreaPixels,
    flipHorizontal,
    flipVertical,
    outputFormat,
    quality,
    originalFile,
  ]);

  const downloadCroppedImage = useCallback(() => {
    if (!croppedImage) return;

    const a = document.createElement("a");
    a.href = croppedImage;
    const baseName = fileName.replace(/\.[^/.]+$/, "");
    let ext = "png";
    if (outputFormat !== "original") {
      ext = outputFormat === "jpeg" ? "jpg" : outputFormat;
    } else {
      ext = fileName.split(".").pop() || "png";
    }
    a.download = `${baseName}-cropped.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success("Image downloaded");
  }, [croppedImage, fileName, outputFormat]);

  const reset = () => {
    setImageSrc(null);
    setOriginalFile(null);
    setFileName("");
    setCroppedImage(null);
    setRotation(0);
    setFlipHorizontal(false);
    setFlipVertical(false);
    setZoom(1);
    setAspect(undefined);
    setUseCustomDimensions(false);
    setCustomWidth(0);
    setCustomHeight(0);
  };

  const rotateImage = (degrees: number) => {
    setRotation((prev) => (prev + degrees) % 360);
  };

  return (
    <>
      <div className="container mx-auto px-4 py-4 sm:py-6 lg:py-8 sm:px-6 lg:px-8">
        {!imageSrc ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileChange(e.dataTransfer.files);
            }}
            onDragOver={(e) => e.preventDefault()}
            className="cursor-pointer rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all hover:border-primary/50 hover:bg-muted/50"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files)}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-4">
              <div className="flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 shadow-lg">
                <Upload className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <p className="text-base sm:text-lg font-medium">
                  Drop an image here or click to upload
                </p>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  Supports PNG, JPG, WebP, GIF
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
            {/* Mobile-first: Settings first, then crop area */}
            <Card className="lg:w-80 lg:flex-shrink-0 order-2 lg:order-1">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                  <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
                  Crop Settings
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Configure crop options
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <Tabs
                  value={useCustomDimensions ? "custom" : "preset"}
                  onValueChange={(v) => setUseCustomDimensions(v === "custom")}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-2 h-9 sm:h-10">
                    <TabsTrigger value="preset" className="text-xs sm:text-sm">
                      Presets
                    </TabsTrigger>
                    <TabsTrigger value="custom" className="text-xs sm:text-sm">
                      Custom
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent
                    value="preset"
                    className="space-y-3 sm:space-y-4 mt-3 sm:mt-4"
                  >
                    <Label className="text-xs sm:text-sm">Aspect Ratio</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[200px] sm:max-h-[300px] overflow-y-auto">
                      {aspectRatios.map((ratio) => (
                        <Button
                          key={ratio.name}
                          variant={
                            aspect === ratio.value ||
                            (aspect === undefined && ratio.value === 0)
                              ? "default"
                              : "outline"
                          }
                          size="sm"
                          onClick={() => handleAspectRatioChange(ratio.value)}
                          className="gap-1 flex-col h-auto py-2 text-xs"
                        >
                          <ratio.icon className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span>{ratio.name}</span>
                          <span className="text-[10px] text-muted-foreground hidden sm:block">
                            {ratio.description}
                          </span>
                        </Button>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent
                    value="custom"
                    className="space-y-3 sm:space-y-4 mt-3 sm:mt-4"
                  >
                    <div className="grid grid-cols-2 gap-2 sm:gap-4">
                      <div className="space-y-1.5 sm:space-y-2">
                        <Label className="text-xs sm:text-sm">Width (px)</Label>
                        <Input
                          type="number"
                          value={customWidth || ""}
                          onChange={(e) =>
                            setCustomWidth(parseInt(e.target.value) || 0)
                          }
                          min={1}
                          placeholder="Width"
                          className="h-8 sm:h-10 text-xs sm:text-sm"
                        />
                      </div>
                      <div className="space-y-1.5 sm:space-y-2">
                        <Label className="text-xs sm:text-sm">
                          Height (px)
                        </Label>
                        <Input
                          type="number"
                          value={customHeight || ""}
                          onChange={(e) =>
                            setCustomHeight(parseInt(e.target.value) || 0)
                          }
                          min={1}
                          placeholder="Height"
                          className="h-8 sm:h-10 text-xs sm:text-sm"
                        />
                      </div>
                    </div>
                    <Button
                      onClick={handleCustomDimensions}
                      size="sm"
                      className="w-full text-xs sm:text-sm"
                      disabled={customWidth === 0 || customHeight === 0}
                    >
                      Apply Dimensions
                    </Button>
                  </TabsContent>
                </Tabs>

                <div className="space-y-3 sm:space-y-4 border-t pt-3 sm:pt-4">
                  <Label className="text-xs sm:text-sm">
                    Image Transformations
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => rotateImage(-90)}
                      className="gap-1.5 sm:gap-2 text-xs sm:text-sm h-8 sm:h-9"
                    >
                      <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Rotate Left</span>
                      <span className="sm:hidden">Left</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => rotateImage(90)}
                      className="gap-1.5 sm:gap-2 text-xs sm:text-sm h-8 sm:h-9"
                    >
                      <RotateCw className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Rotate Right</span>
                      <span className="sm:hidden">Right</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFlipHorizontal(!flipHorizontal)}
                      className={cn(
                        "gap-1.5 sm:gap-2 text-xs sm:text-sm h-8 sm:h-9",
                        flipHorizontal && "bg-primary text-primary-foreground"
                      )}
                    >
                      <FlipHorizontal className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Flip H</span>
                      <span className="sm:hidden">H</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFlipVertical(!flipVertical)}
                      className={cn(
                        "gap-1.5 sm:gap-2 text-xs sm:text-sm h-8 sm:h-9",
                        flipVertical && "bg-primary text-primary-foreground"
                      )}
                    >
                      <FlipVertical className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Flip V</span>
                      <span className="sm:hidden">V</span>
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 sm:space-y-3 border-t pt-3 sm:pt-4">
                  <Label className="text-xs sm:text-sm">Zoom</Label>
                  <div className="space-y-2">
                    <Slider
                      value={[zoom]}
                      onValueChange={([v]) => setZoom(v)}
                      min={1}
                      max={3}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>1x</span>
                      <span className="font-mono">{zoom.toFixed(1)}x</span>
                      <span>3x</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 sm:space-y-3 border-t pt-3 sm:pt-4">
                  <Label className="text-xs sm:text-sm">Output Format</Label>
                  <Select
                    value={outputFormat}
                    onValueChange={(v) => setOutputFormat(v as OutputFormat)}
                  >
                    <SelectTrigger className="h-8 sm:h-10 text-xs sm:text-sm">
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
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs sm:text-sm">
                        Quality: {quality}%
                      </Label>
                      <Badge variant="outline" className="text-xs">
                        {quality}%
                      </Badge>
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

                <div className="flex items-center justify-between border-t pt-3 sm:pt-4">
                  <Label className="flex items-center gap-2 text-xs sm:text-sm">
                    <Grid3x3 className="h-3 w-3 sm:h-4 sm:w-4" />
                    Show Grid
                  </Label>
                  <Switch
                    checked={showGrid}
                    onCheckedChange={setShowGrid}
                    className="scale-90 sm:scale-100"
                  />
                </div>

                {originalDimensions.width > 0 && (
                  <Card className="bg-muted/50">
                    <CardContent className="p-2 sm:p-3 space-y-1 text-[10px] sm:text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Original:</span>
                        <span className="font-mono">
                          {originalDimensions.width} ×{" "}
                          {originalDimensions.height}px
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Size:</span>
                        <span className="font-mono">
                          {formatFileSize(originalSize)}
                        </span>
                      </div>
                      {croppedDimensions.width > 0 && (
                        <>
                          <div className="flex items-center justify-between pt-1 border-t">
                            <span className="text-muted-foreground">
                              Cropped:
                            </span>
                            <span className="font-mono text-emerald-600 dark:text-emerald-400">
                              {croppedDimensions.width} ×{" "}
                              {croppedDimensions.height}px
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Size:</span>
                            <span className="font-mono">
                              {formatFileSize(croppedSize)}
                            </span>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                )}

                <div className="space-y-2 pt-2 border-t">
                  <Button
                    onClick={onCrop}
                    className="w-full text-xs sm:text-sm h-9 sm:h-10"
                    size="lg"
                    disabled={isProcessing}
                  >
                    <Crop className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                    {isProcessing ? "Processing..." : "Crop Image"}
                  </Button>
                  {croppedImage && (
                    <Button
                      onClick={downloadCroppedImage}
                      variant="default"
                      className="w-full text-xs sm:text-sm h-9 sm:h-10"
                    >
                      <Download className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      Download
                    </Button>
                  )}
                  <Button
                    onClick={reset}
                    variant="ghost"
                    className="w-full text-xs sm:text-sm h-9 sm:h-10"
                  >
                    <RotateCcw className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                    Start Over
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Crop Area - Mobile-first: Full width, responsive height */}
            <div className="flex-1 order-1 lg:order-2 space-y-4">
              <Card>
                <CardHeader className="pb-2 sm:pb-3">
                  <CardTitle className="text-base sm:text-lg">
                    Crop Area
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-2 sm:p-4">
                  <div
                    className="relative w-full bg-black rounded-lg overflow-hidden"
                    style={{
                      aspectRatio: "16/9",
                      minHeight: "300px",
                      maxHeight: "70vh",
                    }}
                  >
                    <Cropper
                      image={imageSrc || undefined}
                      crop={crop}
                      zoom={zoom}
                      rotation={rotation}
                      aspect={aspect}
                      onCropChange={setCrop}
                      onZoomChange={setZoom}
                      onRotationChange={setRotation}
                      onCropComplete={onCropComplete}
                      cropShape="rect"
                      showGrid={showGrid}
                      style={{
                        containerStyle: {
                          width: "100%",
                          height: "100%",
                        },
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {croppedImage && (
                <Card>
                  <CardHeader className="pb-2 sm:pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                        Cropped Preview
                      </CardTitle>
                      <Badge variant="outline" className="gap-1 text-xs">
                        <Info className="h-3 w-3" />
                        {croppedDimensions.width} × {croppedDimensions.height}px
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="relative rounded-lg overflow-hidden bg-muted p-2 sm:p-4 flex items-center justify-center">
                      <img
                        src={croppedImage}
                        alt="Cropped"
                        className="max-w-full max-h-[300px] sm:max-h-[400px] rounded-lg object-contain shadow-lg"
                      />
                    </div>
                    <div className="mt-3 sm:mt-4 flex items-center justify-between text-xs sm:text-sm text-muted-foreground">
                      <span>File size: {formatFileSize(croppedSize)}</span>
                      <span>
                        {Math.round(
                          ((originalSize - croppedSize) / originalSize) * 100
                        )}
                        % smaller
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
