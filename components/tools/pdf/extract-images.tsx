"use client";

import { useState, useRef } from "react";
import { Image, Upload, Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { PDFDocument } from "pdf-lib";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export function PdfExtractImages() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extractedImages, setExtractedImages] = useState<string[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".pdf")) {
      toast.error("Please select a PDF file");
      return;
    }

    setPdfFile(file);
    setExtractedImages([]);
  };

  const extractImages = async () => {
    if (!pdfFile) {
      toast.error("Upload a PDF first");
      return;
    }

    setIsExtracting(true);
    setExtractedImages([]);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const images: string[] = [];

      // Extract embedded images
      const pdfDocDict = pdfDoc as unknown as {
        context: { doc: { catalog: { Pages: { Kids: unknown[] } } } };
      };

      // Note: pdf-lib doesn't directly expose image extraction
      // This is a simplified version - full extraction requires more complex parsing
      toast.error(
        "Image extraction from PDF requires advanced parsing. This is a UI placeholder."
      );

      // For production, consider using pdf.js or server-side processing
      setExtractedImages([]);
    } catch (error) {
      toast.error("Failed to extract images from PDF");
    } finally {
      setIsExtracting(false);
    }
  };

  const downloadImage = (imageUrl: string, index: number) => {
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `extracted-image-${index + 1}.png`;
    a.click();
    toast.success("Downloaded");
  };

  const clear = () => {
    extractedImages.forEach((url) => URL.revokeObjectURL(url));
    setPdfFile(null);
    setExtractedImages([]);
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
                    Extract all embedded images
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
                  <Button
                    onClick={extractImages}
                    className="w-full"
                    disabled={isExtracting}
                  >
                    {isExtracting ? "Extracting..." : "Extract Images"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Extracted Images */}
          {extractedImages.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label>Extracted Images ({extractedImages.length})</Label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {extractedImages.map((imageUrl, index) => (
                    <div key={index} className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imageUrl}
                        alt={`Extracted ${index + 1}`}
                        className="w-full rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => downloadImage(imageUrl, index)}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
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
                Full image extraction from PDFs requires advanced parsing of the
                PDF structure. For production use, consider using pdf.js with
                custom image extraction logic or server-side processing with
                specialized PDF libraries.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
