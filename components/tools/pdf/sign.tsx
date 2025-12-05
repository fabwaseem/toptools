"use client";

import { useState, useRef, useCallback } from "react";
import { PenTool, Upload, Download, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { PDFDocument, rgb } from "pdf-lib";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SignatureType = "draw" | "type" | "image";

interface Signature {
  x: number;
  y: number;
  width: number;
  height: number;
  data?: string; // For drawn signatures
  text?: string; // For typed signatures
  imageUrl?: string; // For image signatures
}

export function PdfSign() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [signatureType, setSignatureType] = useState<SignatureType>("draw");
  const [signatureText, setSignatureText] = useState("");
  const [signatureImage, setSignatureImage] = useState<string | null>(null);
  const [signatures, setSignatures] = useState<Signature[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".pdf")) {
      toast.error("Please select a PDF file");
      return;
    }

    setPdfFile(file);
  };

  const handleSignatureImageSelect = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const url = URL.createObjectURL(file);
    setSignatureImage(url);
  };

  const addSignature = () => {
    if (signatureType === "draw" && !drawingCanvasRef.current) return;
    if (signatureType === "type" && !signatureText.trim()) {
      toast.error("Enter signature text");
      return;
    }
    if (signatureType === "image" && !signatureImage) {
      toast.error("Upload a signature image");
      return;
    }

    const newSignature: Signature = {
      x: 100,
      y: 100,
      width: 200,
      height: 80,
    };

    if (signatureType === "draw") {
      const canvas = drawingCanvasRef.current;
      if (canvas) {
        newSignature.data = canvas.toDataURL();
      }
    } else if (signatureType === "type") {
      newSignature.text = signatureText;
    } else {
      newSignature.imageUrl = signatureImage || undefined;
    }

    setSignatures((prev) => [...prev, newSignature]);
    toast.success("Signature added");
  };

  const applySignatures = async () => {
    if (!pdfFile || signatures.length === 0) {
      toast.error("Add at least one signature");
      return;
    }

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];
      const { width, height } = firstPage.getSize();

      for (const sig of signatures) {
        if (sig.data) {
          // Draw signature
          const image = await pdfDoc.embedPng(sig.data);
          firstPage.drawImage(image, {
            x: sig.x,
            y: height - sig.y - sig.height,
            width: sig.width,
            height: sig.height,
          });
        } else if (sig.text) {
          // Type signature
          firstPage.drawText(sig.text, {
            x: sig.x,
            y: height - sig.y,
            size: 24,
            color: rgb(0, 0, 0),
          });
        } else if (sig.imageUrl) {
          // Image signature
          const imageBytes = await fetch(sig.imageUrl).then((res) =>
            res.arrayBuffer()
          );
          const image = await pdfDoc.embedPng(imageBytes);
          firstPage.drawImage(image, {
            x: sig.x,
            y: height - sig.y - sig.height,
            width: sig.width,
            height: sig.height,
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
      a.download = pdfFile.name.replace(".pdf", "-signed.pdf");
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF signed");
    } catch (error) {
      toast.error("Failed to sign PDF");
    }
  };

  const clear = () => {
    if (signatureImage) URL.revokeObjectURL(signatureImage);
    setPdfFile(null);
    setSignatures([]);
    setSignatureImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (signatureInputRef.current) signatureInputRef.current.value = "";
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
                    Add electronic signatures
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

          {/* Signature Options */}
          {pdfFile && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <Tabs
                  value={signatureType}
                  onValueChange={(v) => setSignatureType(v as SignatureType)}
                >
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="draw">Draw</TabsTrigger>
                    <TabsTrigger value="type">Type</TabsTrigger>
                    <TabsTrigger value="image">Image</TabsTrigger>
                  </TabsList>

                  <TabsContent value="draw" className="mt-4">
                    <div>
                      <Label>Draw Your Signature</Label>
                      <canvas
                        ref={drawingCanvasRef}
                        className="border rounded-lg w-full h-32 cursor-crosshair"
                        onMouseDown={() => setIsDrawing(true)}
                        onMouseUp={() => setIsDrawing(false)}
                        onMouseMove={(e) => {
                          if (!isDrawing || !drawingCanvasRef.current) return;
                          const canvas = drawingCanvasRef.current;
                          const ctx = canvas.getContext("2d");
                          if (!ctx) return;
                          const rect = canvas.getBoundingClientRect();
                          const x = e.clientX - rect.left;
                          const y = e.clientY - rect.top;
                          ctx.fillStyle = "#000";
                          ctx.fillRect(x, y, 2, 2);
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const canvas = drawingCanvasRef.current;
                          if (canvas) {
                            const ctx = canvas.getContext("2d");
                            if (ctx) {
                              ctx.clearRect(0, 0, canvas.width, canvas.height);
                            }
                          }
                        }}
                        className="mt-2"
                      >
                        Clear
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="type" className="mt-4">
                    <div>
                      <Label htmlFor="sigText">Signature Text</Label>
                      <Input
                        id="sigText"
                        value={signatureText}
                        onChange={(e) => setSignatureText(e.target.value)}
                        placeholder="Your name"
                        className="mt-1"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="image" className="mt-4">
                    <input
                      ref={signatureInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleSignatureImageSelect}
                      className="hidden"
                    />

                    {!signatureImage ? (
                      <div
                        onClick={() => signatureInputRef.current?.click()}
                        className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                      >
                        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm">Upload signature image</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label>Signature Image</Label>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={signatureImage}
                          alt="Signature"
                          className="w-48 h-24 object-contain rounded border"
                        />
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                <Button onClick={addSignature} className="w-full">
                  <PenTool className="h-4 w-4 mr-2" />
                  Add Signature
                </Button>

                {signatures.length > 0 && (
                  <div className="space-y-2">
                    <Label>Signatures ({signatures.length})</Label>
                    {signatures.map((sig, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-muted rounded"
                      >
                        <span className="text-sm">
                          Signature {index + 1} ({signatureType})
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setSignatures((prev) =>
                              prev.filter((_, i) => i !== index)
                            )
                          }
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  onClick={applySignatures}
                  className="w-full"
                  disabled={signatures.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Apply Signatures & Download
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
