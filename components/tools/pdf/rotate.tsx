"use client";

import { useState, useRef } from "react";
import { RotateCw, Upload, Download, Trash2, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import { PDFDocument, degrees } from "pdf-lib";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Rotation = 90 | 180 | 270;

export function PdfRotate() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [rotation, setRotation] = useState<Rotation>(90);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".pdf")) {
      toast.error("Please select a PDF file");
      return;
    }

    setPdfFile(file);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pages = pdfDoc.getPageCount();
      setTotalPages(pages);
      setSelectedPages(Array.from({ length: pages }, (_, i) => i + 1));
    } catch (error) {
      toast.error("Failed to load PDF");
    }
  };

  const togglePage = (pageNum: number) => {
    setSelectedPages((prev) =>
      prev.includes(pageNum)
        ? prev.filter((p) => p !== pageNum)
        : [...prev, pageNum].sort((a, b) => a - b)
    );
  };

  const rotatePdf = async () => {
    if (!pdfFile || selectedPages.length === 0) {
      toast.error("Select pages to rotate");
      return;
    }

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pages = pdfDoc.getPages();

      for (const pageNum of selectedPages) {
        if (pageNum > 0 && pageNum <= pages.length) {
          const page = pages[pageNum - 1];
          const { width, height } = page.getSize();
          const currentRotation = page.getRotation();

          // Rotate page (add to current rotation)
          // getRotation() returns a Rotation object, we need to extract the angle
          const currentAngle =
            typeof currentRotation === "object" && "angle" in currentRotation
              ? currentRotation.angle
              : 0;
          const newRotation = (currentAngle + rotation) % 360;
          page.setRotation(degrees(newRotation));

          // Adjust size if needed for 90/270 degree rotations
          if (rotation === 90 || rotation === 270) {
            page.setSize(height, width);
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as BlobPart], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFile.name.replace(".pdf", "-rotated.pdf");
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF rotated and downloaded");
    } catch (error) {
      toast.error("Failed to rotate PDF");
    }
  };

  const clear = () => {
    setPdfFile(null);
    setSelectedPages([]);
    setTotalPages(0);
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
                    Select pages to rotate
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{pdfFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {totalPages} pages
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Options */}
          {pdfFile && totalPages > 0 && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label>Rotation Angle</Label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant={rotation === 90 ? "default" : "outline"}
                      onClick={() => setRotation(90)}
                      className="flex-1"
                    >
                      <RotateCw className="h-4 w-4 mr-2" />
                      90° Clockwise
                    </Button>
                    <Button
                      variant={rotation === 180 ? "default" : "outline"}
                      onClick={() => setRotation(180)}
                      className="flex-1"
                    >
                      180°
                    </Button>
                    <Button
                      variant={rotation === 270 ? "default" : "outline"}
                      onClick={() => setRotation(270)}
                      className="flex-1"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      90° Counter-clockwise
                    </Button>
                  </div>
                </div>

                <div>
                  <Label>Select Pages ({selectedPages.length} selected)</Label>
                  <div className="flex items-center gap-2 mt-2 mb-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSelectedPages(
                          Array.from({ length: totalPages }, (_, i) => i + 1)
                        )
                      }
                    >
                      Select All
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedPages([])}
                    >
                      Clear
                    </Button>
                  </div>
                  <div className="grid gap-2 grid-cols-10 max-h-60 overflow-y-auto p-2 border rounded">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (pageNum) => (
                        <Button
                          key={pageNum}
                          variant={
                            selectedPages.includes(pageNum)
                              ? "default"
                              : "outline"
                          }
                          size="sm"
                          onClick={() => togglePage(pageNum)}
                          className="h-8"
                        >
                          {pageNum}
                        </Button>
                      )
                    )}
                  </div>
                </div>

                <Button
                  onClick={rotatePdf}
                  className="w-full"
                  disabled={selectedPages.length === 0}
                >
                  <RotateCw className="h-4 w-4 mr-2" />
                  Rotate Selected Pages
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
