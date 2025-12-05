"use client";

import { useState, useMemo, useRef } from "react";
import { Eye, Upload, Download, RotateCcw, Copy, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ColorBlindnessType =
  | "protanopia"
  | "protanomaly"
  | "deuteranopia"
  | "deuteranomaly"
  | "tritanopia"
  | "tritanomaly"
  | "achromatopsia"
  | "achromatomaly";

interface BlindnessInfo {
  label: string;
  description: string;
  prevalence: string;
  affects: string;
}

const BLINDNESS_TYPES: Record<ColorBlindnessType, BlindnessInfo> = {
  protanopia: {
    label: "Protanopia",
    description: "Red-blind (cannot see red light)",
    prevalence: "~1% of men",
    affects: "Red and green colors",
  },
  protanomaly: {
    label: "Protanomaly",
    description: "Red-weak (reduced sensitivity to red)",
    prevalence: "~1% of men",
    affects: "Red colors appear duller",
  },
  deuteranopia: {
    label: "Deuteranopia",
    description: "Green-blind (cannot see green light)",
    prevalence: "~1% of men",
    affects: "Red and green colors",
  },
  deuteranomaly: {
    label: "Deuteranomaly",
    description: "Green-weak (reduced sensitivity to green)",
    prevalence: "~5% of men",
    affects: "Green colors appear duller",
  },
  tritanopia: {
    label: "Tritanopia",
    description: "Blue-blind (cannot see blue light)",
    prevalence: "~0.01% of population",
    affects: "Blue and yellow colors",
  },
  tritanomaly: {
    label: "Tritanomaly",
    description: "Blue-weak (reduced sensitivity to blue)",
    prevalence: "~0.01% of population",
    affects: "Blue colors appear duller",
  },
  achromatopsia: {
    label: "Achromatopsia",
    description: "Complete color blindness (monochromacy)",
    prevalence: "~0.00003% of population",
    affects: "All colors appear as shades of gray",
  },
  achromatomaly: {
    label: "Achromatomaly",
    description: "Partial color blindness",
    prevalence: "Very rare",
    affects: "Severely reduced color vision",
  },
};

// Color transformation matrices for different types of color blindness
// These matrices transform RGB values to simulate color blindness
const COLOR_MATRICES: Record<ColorBlindnessType, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  protanomaly: [
    [0.817, 0.183, 0],
    [0.333, 0.667, 0],
    [0, 0.125, 0.875],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  deuteranomaly: [
    [0.8, 0.2, 0],
    [0.258, 0.742, 0],
    [0, 0.142, 0.858],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
  tritanomaly: [
    [0.967, 0.033, 0],
    [0, 0.733, 0.267],
    [0, 0.183, 0.817],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
  achromatomaly: [
    [0.618, 0.32, 0.062],
    [0.163, 0.775, 0.062],
    [0.163, 0.32, 0.516],
  ],
};

export function ColorBlindnessSimulator() {
  const [blindnessType, setBlindnessType] = useState<ColorBlindnessType>("deuteranopia");
  const [colorInput, setColorInput] = useState("#FF0000");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"color" | "image">("color");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Convert hex to RGB
  const hexToRgb = (hex: string): [number, number, number] | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [
          parseInt(result[1], 16),
          parseInt(result[2], 16),
          parseInt(result[3], 16),
        ]
      : null;
  };

  // Convert RGB to hex
  const rgbToHex = (r: number, g: number, b: number): string => {
    return `#${[r, g, b]
      .map((x) => {
        const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
      })
      .join("")}`;
  };

  // Apply color blindness transformation
  const applyColorBlindness = (
    r: number,
    g: number,
    b: number,
    type: ColorBlindnessType
  ): [number, number, number] => {
    const matrix = COLOR_MATRICES[type];
    const newR = r * matrix[0][0] + g * matrix[0][1] + b * matrix[0][2];
    const newG = r * matrix[1][0] + g * matrix[1][1] + b * matrix[1][2];
    const newB = r * matrix[2][0] + g * matrix[2][1] + b * matrix[2][2];
    return [newR, newG, newB];
  };

  // Calculate simulated color
  const simulatedColor = useMemo(() => {
    const rgb = hexToRgb(colorInput);
    if (!rgb) return null;

    const [r, g, b] = applyColorBlindness(rgb[0], rgb[1], rgb[2], blindnessType);
    return rgbToHex(r, g, b);
  }, [colorInput, blindnessType]);

  // Process image
  const processImage = () => {
    if (!imageFile || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const matrix = COLOR_MATRICES[blindnessType];

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const newR = r * matrix[0][0] + g * matrix[0][1] + b * matrix[0][2];
        const newG = r * matrix[1][0] + g * matrix[1][1] + b * matrix[1][2];
        const newB = r * matrix[2][0] + g * matrix[2][1] + b * matrix[2][2];

        data[i] = Math.max(0, Math.min(255, newR));
        data[i + 1] = Math.max(0, Math.min(255, newG));
        data[i + 2] = Math.max(0, Math.min(255, newB));
      }

      ctx.putImageData(imageData, 0, 0);
      setProcessedImage(canvas.toDataURL());
      toast.success("Image processed");
    };

    img.src = imagePreview || "";
  };

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Download processed image
  const downloadImage = () => {
    if (!processedImage) return;

    const link = document.createElement("a");
    link.download = `colorblind-${blindnessType}-${Date.now()}.png`;
    link.href = processedImage;
    link.click();
    toast.success("Image downloaded");
  };

  // Copy color
  const copyColor = async (color: string) => {
    try {
      await navigator.clipboard.writeText(color);
      toast.success("Color copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const reset = () => {
    setColorInput("#FF0000");
    setImageFile(null);
    setImagePreview(null);
    setProcessedImage(null);
    setBlindnessType("deuteranopia");
    toast.success("Reset");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Eye className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Color Blindness Simulator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              See how colors appear to people with different types of color blindness
            </p>
          </div>

          {/* Blindness Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Color Blindness Type</CardTitle>
              <CardDescription>
                Select the type of color blindness to simulate
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                value={blindnessType}
                onValueChange={(v) => setBlindnessType(v as ColorBlindnessType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BLINDNESS_TYPES).map(([key, info]) => (
                    <SelectItem key={key} value={key}>
                      {info.label} - {info.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium mb-1">
                  {BLINDNESS_TYPES[blindnessType].label}
                </p>
                <p className="text-sm text-muted-foreground">
                  {BLINDNESS_TYPES[blindnessType].description}
                </p>
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                  <span>
                    Prevalence: {BLINDNESS_TYPES[blindnessType].prevalence}
                  </span>
                  <span>Affects: {BLINDNESS_TYPES[blindnessType].affects}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Content Tabs */}
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "color" | "image")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="color">Single Color</TabsTrigger>
              <TabsTrigger value="image">Image</TabsTrigger>
            </TabsList>

            {/* Color Tab */}
            <TabsContent value="color" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Color Input</CardTitle>
                  <CardDescription>
                    Enter a color to see how it appears with color blindness
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="color-input">Color</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        id="color-input"
                        type="color"
                        value={colorInput}
                        onChange={(e) => setColorInput(e.target.value)}
                        className="w-20 h-10"
                      />
                      <Input
                        type="text"
                        value={colorInput}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                            setColorInput(value);
                          }
                        }}
                        placeholder="#FF0000"
                        className="flex-1 font-mono"
                      />
                      <Button
                        onClick={() => copyColor(colorInput)}
                        variant="outline"
                        size="icon"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Color Comparison */}
              {simulatedColor && (
                <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
                  <CardHeader>
                    <CardTitle>Color Comparison</CardTitle>
                    <CardDescription>
                      Original vs. Simulated color
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Original */}
                      <div className="space-y-2">
                        <Label>Original Color</Label>
                        <div
                          className="w-full h-32 rounded-lg border-2 border-border"
                          style={{ backgroundColor: colorInput }}
                        />
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="font-mono">
                            {colorInput}
                          </Badge>
                          <Button
                            onClick={() => copyColor(colorInput)}
                            variant="outline"
                            size="sm"
                          >
                            <Copy className="h-4 w-4 mr-2" />
                            Copy
                          </Button>
                        </div>
                      </div>

                      {/* Simulated */}
                      <div className="space-y-2">
                        <Label>
                          Simulated ({BLINDNESS_TYPES[blindnessType].label})
                        </Label>
                        <div
                          className="w-full h-32 rounded-lg border-2 border-primary"
                          style={{ backgroundColor: simulatedColor }}
                        />
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="font-mono">
                            {simulatedColor}
                          </Badge>
                          <Button
                            onClick={() => copyColor(simulatedColor)}
                            variant="outline"
                            size="sm"
                          >
                            <Copy className="h-4 w-4 mr-2" />
                            Copy
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Image Tab */}
            <TabsContent value="image" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Image Upload</CardTitle>
                  <CardDescription>
                    Upload an image to see how it appears with color blindness
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline"
                      className="w-full"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Image
                    </Button>
                  </div>

                  {imagePreview && (
                    <div>
                      <Button
                        onClick={processImage}
                        className="w-full"
                      >
                        Process Image
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Image Comparison */}
              {(imagePreview || processedImage) && (
                <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
                  <CardHeader>
                    <CardTitle>Image Comparison</CardTitle>
                    <CardDescription>
                      Original vs. Simulated image
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Original */}
                      {imagePreview && (
                        <div className="space-y-2">
                          <Label>Original Image</Label>
                          <img
                            src={imagePreview}
                            alt="Original"
                            className="w-full rounded-lg border-2 border-border"
                          />
                        </div>
                      )}

                      {/* Processed */}
                      {processedImage && (
                        <div className="space-y-2">
                          <Label>
                            Simulated ({BLINDNESS_TYPES[blindnessType].label})
                          </Label>
                          <img
                            src={processedImage}
                            alt="Simulated"
                            className="w-full rounded-lg border-2 border-primary"
                          />
                          <Button
                            onClick={downloadImage}
                            variant="outline"
                            className="w-full"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download Processed Image
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          {/* Hidden canvas for image processing */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Actions */}
          <div className="flex gap-2">
            <Button onClick={reset} variant="outline" className="flex-1">
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Color Blindness</AlertTitle>
            <AlertDescription>
              Color blindness affects how people perceive colors. This simulator
              uses mathematical transformations to approximate how colors appear
              to people with different types of color vision deficiencies. The
              most common types are deuteranopia and protanopia (red-green color
              blindness), which affect approximately 8% of men and 0.5% of women.
              Use this tool to ensure your designs are accessible to everyone.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
