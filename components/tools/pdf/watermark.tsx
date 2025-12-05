"use client";

import { useState, useRef } from "react";
import {
  Stamp,
  Upload,
  Download,
  Trash2,
  Type,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type WatermarkType = "text" | "image";

export function PdfWatermark() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [watermarkType, setWatermarkType] = useState<WatermarkType>("text");
  const [watermarkText, setWatermarkText] = useState("Watermark");
  const [watermarkImage, setWatermarkImage] = useState<string | null>(null);
  const [position, setPosition] = useState("center");
  const [opacity, setOpacity] = useState(50);
  const [fontSize, setFontSize] = useState(48);
  const [rotation, setRotation] = useState(45);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const watermarkInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".pdf")) {
      toast.error("Please select a PDF file");
      return;
    }

    setPdfFile(file);
  };

  const handleWatermarkImageSelect = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const url = URL.createObjectURL(file);
    setWatermarkImage(url);
  };

  const addWatermark = async () => {
    if (!pdfFile) {
      toast.error("Upload a PDF first");
      return;
    }

    if (watermarkType === "text" && !watermarkText.trim()) {
      toast.error("Enter watermark text");
      return;
    }

    if (watermarkType === "image" && !watermarkImage) {
      toast.error("Upload a watermark image");
      return;
    }

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pages = pdfDoc.getPages();

      for (const page of pages) {
        const { width, height } = page.getSize();

        if (watermarkType === "text") {
          const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
          const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);
          const textHeight = fontSize;

          let x = width / 2;
          let y = height / 2;

          // Adjust position
          switch (position) {
            case "top-left":
              x = width * 0.25;
              y = height * 0.75;
              break;
            case "top-right":
              x = width * 0.75;
              y = height * 0.75;
              break;
            case "bottom-left":
              x = width * 0.25;
              y = height * 0.25;
              break;
            case "bottom-right":
              x = width * 0.75;
              y = height * 0.25;
              break;
            case "center":
            default:
              x = width / 2;
              y = height / 2;
              break;
          }

          page.drawText(watermarkText, {
            x: x - textWidth / 2,
            y: y - textHeight / 2,
            size: fontSize,
            font,
            color: rgb(0.5, 0.5, 0.5),
            opacity: opacity / 100,
            rotate: degrees(rotation),
          });
        } else {
          // Image watermark
          const imageBytes = await fetch(watermarkImage!).then((res) =>
            res.arrayBuffer()
          );
          let image;
          if (watermarkImage!.includes("png")) {
            image = await pdfDoc.embedPng(imageBytes);
          } else {
            image = await pdfDoc.embedJpg(imageBytes);
          }

          const imageDims = image.scale(0.3);
          let x = (width - imageDims.width) / 2;
          let y = (height - imageDims.height) / 2;

          switch (position) {
            case "top-left":
              x = width * 0.1;
              y = height * 0.7;
              break;
            case "top-right":
              x = width * 0.7;
              y = height * 0.7;
              break;
            case "bottom-left":
              x = width * 0.1;
              y = height * 0.1;
              break;
            case "bottom-right":
              x = width * 0.7;
              y = height * 0.1;
              break;
          }

          page.drawImage(image, {
            x,
            y,
            width: imageDims.width,
            height: imageDims.height,
            opacity: opacity / 100,
            rotate: degrees(rotation),
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as BlobPart], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFile.name.replace(".pdf", "-watermarked.pdf");
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Watermark added");
    } catch (error) {
      toast.error("Failed to add watermark");
    }
  };

  const clear = () => {
    setPdfFile(null);
    if (watermarkImage) URL.revokeObjectURL(watermarkImage);
    setWatermarkImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (watermarkInputRef.current) watermarkInputRef.current.value = "";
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
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!pdfFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Upload a PDF</p>
                  <p className="text-sm text-muted-foreground">
                    Add watermarks to protect your document
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{pdfFile.name}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Watermark Options */}
          {pdfFile && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <Tabs
                  value={watermarkType}
                  onValueChange={(v) => setWatermarkType(v as WatermarkType)}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text">
                      <Type className="h-4 w-4 mr-2" />
                      Text
                    </TabsTrigger>
                    <TabsTrigger value="image">
                      <ImageIcon className="h-4 w-4 mr-2" />
                      Image
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="text" className="space-y-4 mt-4">
                    <div>
                      <Label htmlFor="text">Watermark Text</Label>
                      <Input
                        id="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        placeholder="Enter watermark text"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Font Size: {fontSize}pt</Label>
                      <Slider
                        value={[fontSize]}
                        onValueChange={([v]) => setFontSize(v)}
                        min={12}
                        max={72}
                        step={4}
                        className="mt-2"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="image" className="space-y-4 mt-4">
                    <input
                      ref={watermarkInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleWatermarkImageSelect}
                      className="hidden"
                    />

                    {!watermarkImage ? (
                      <div
                        onClick={() => watermarkInputRef.current?.click()}
                        className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                      >
                        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm">Upload watermark image</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label>Watermark Image</Label>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={watermarkImage}
                          alt="Watermark"
                          className="w-32 h-32 object-contain rounded border"
                        />
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                <div>
                  <Label>Position</Label>
                  <Select value={position} onValueChange={setPosition}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="center">Center</SelectItem>
                      <SelectItem value="top-left">Top Left</SelectItem>
                      <SelectItem value="top-right">Top Right</SelectItem>
                      <SelectItem value="bottom-left">Bottom Left</SelectItem>
                      <SelectItem value="bottom-right">Bottom Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Rotation: {rotation}°</Label>
                  <Slider
                    value={[rotation]}
                    onValueChange={([v]) => setRotation(v)}
                    min={0}
                    max={360}
                    step={15}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Opacity: {opacity}%</Label>
                  <Slider
                    value={[opacity]}
                    onValueChange={([v]) => setOpacity(v)}
                    min={10}
                    max={100}
                    step={5}
                    className="mt-2"
                  />
                </div>

                <Button onClick={addWatermark} className="w-full">
                  <Stamp className="h-4 w-4 mr-2" />
                  Add Watermark
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
