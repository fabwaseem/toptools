"use client";

import { useState, useCallback, useRef } from "react";
import {
  Upload,
  Download,
  Trash2,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileDown,
  Settings2,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

type CompressionPreset =
  | "screen"
  | "ebook"
  | "printer"
  | "prepress"
  | "default";
type ImageCompressionLevel = "none" | "low" | "medium" | "high" | "maximum";

interface CompressedPDF {
  id: string;
  file: File;
  originalSize: number;
  compressedSize: number;
  compressedBlob: Blob | null;
  pageCount?: number;
  status: "pending" | "compressing" | "done" | "error";
  error?: string;
}

export function PDFCompressor() {
  const [pdfs, setPdfs] = useState<CompressedPDF[]>([]);
  const [preset, setPreset] = useState<CompressionPreset>("default");
  const [imageCompression, setImageCompression] =
    useState<ImageCompressionLevel>("medium");
  const [removeMetadata, setRemoveMetadata] = useState(true);
  const [useBackend, setUseBackend] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const presetDescriptions: Record<CompressionPreset, string> = {
    screen: "Smallest size, 72 DPI - for web viewing",
    ebook: "Good balance, 150 DPI - for e-readers",
    printer: "Quality, 300 DPI - for printing",
    prepress: "High quality, 300 DPI - professional printing",
    default: "Balanced compression for most uses",
  };

  const compressWithBackend = useCallback(
    async (pdf: CompressedPDF): Promise<CompressedPDF> => {
      try {
        const formData = new FormData();
        formData.append("file", pdf.file);
        formData.append("preset", preset);
        formData.append("imageCompression", imageCompression);
        formData.append("removeMetadata", String(removeMetadata));
        formData.append("useObjectStreams", "true");

        const response = await fetch(`${API_BASE_URL}/api/pdf/compress`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const error = await response.text();
          throw new Error(error || "Compression failed");
        }

        const compressedBlob = await response.blob();
        const originalSize = parseInt(
          response.headers.get("X-Original-Size") || String(pdf.originalSize),
          10
        );
        const compressedSize = parseInt(
          response.headers.get("X-Compressed-Size") ||
            String(compressedBlob.size),
          10
        );
        const pageCount = parseInt(
          response.headers.get("X-Page-Count") || "0",
          10
        );
        const compressionRatio = parseInt(
          response.headers.get("X-Compression-Ratio") || "0",
          10
        );

        return {
          ...pdf,
          originalSize,
          compressedSize,
          compressedBlob,
          pageCount,
          status: "done",
        };
      } catch (error) {
        return {
          ...pdf,
          status: "error",
          error: error instanceof Error ? error.message : "Compression failed",
        };
      }
    },
    [preset, imageCompression, removeMetadata]
  );

  const compressLocally = useCallback(
    async (pdf: CompressedPDF): Promise<CompressedPDF> => {
      try {
        // Dynamic import for pdf-lib
        const { PDFDocument } = await import("pdf-lib");
        const arrayBuffer = await pdf.file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);

        if (removeMetadata) {
          pdfDoc.setTitle("");
          pdfDoc.setAuthor("");
          pdfDoc.setSubject("");
          pdfDoc.setKeywords([]);
          pdfDoc.setProducer("");
          pdfDoc.setCreator("");
        }

        const compressedBytes = await pdfDoc.save({
          useObjectStreams: true,
          addDefaultPage: false,
        });

        const blob = new Blob([compressedBytes as BlobPart], {
          type: "application/pdf",
        });

        return {
          ...pdf,
          compressedBlob: blob,
          compressedSize: blob.size,
          pageCount: pdfDoc.getPageCount(),
          status: "done",
        };
      } catch {
        return {
          ...pdf,
          status: "error",
          error: "Failed to compress PDF",
        };
      }
    },
    [removeMetadata]
  );

  const compressPDF = useCallback(
    async (pdf: CompressedPDF): Promise<CompressedPDF> => {
      if (useBackend) {
        return compressWithBackend(pdf);
      }
      return compressLocally(pdf);
    },
    [useBackend, compressWithBackend, compressLocally]
  );

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const pdfFiles = Array.from(files).filter(
        (file) => file.type === "application/pdf"
      );

      if (pdfFiles.length === 0) {
        toast.error("Please select valid PDF files");
        return;
      }

      const newPdfs: CompressedPDF[] = pdfFiles.map((file) => ({
        id: Math.random().toString(36).substring(7),
        file,
        originalSize: file.size,
        compressedSize: 0,
        compressedBlob: null,
        status: "pending" as const,
      }));

      setPdfs((prev) => [...prev, ...newPdfs]);

      // Compress PDFs
      for (const pdf of newPdfs) {
        setPdfs((prev) =>
          prev.map((p) =>
            p.id === pdf.id ? { ...p, status: "compressing" } : p
          )
        );

        const compressed = await compressPDF(pdf);

        setPdfs((prev) => prev.map((p) => (p.id === pdf.id ? compressed : p)));
      }

      toast.success(`${pdfFiles.length} PDF(s) processed`);
    },
    [compressPDF]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removePdf = useCallback((id: string) => {
    setPdfs((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const downloadPdf = useCallback((pdf: CompressedPDF) => {
    if (!pdf.compressedBlob) return;

    const url = URL.createObjectURL(pdf.compressedBlob);
    const a = document.createElement("a");
    a.href = url;
    const baseName = pdf.file.name.replace(/\.pdf$/i, "");
    a.download = `${baseName}-compressed.pdf`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const downloadAll = useCallback(() => {
    const completedPdfs = pdfs.filter(
      (p) => p.status === "done" && p.compressedBlob
    );
    completedPdfs.forEach(downloadPdf);
    toast.success(`Downloaded ${completedPdfs.length} PDF(s)`);
  }, [pdfs, downloadPdf]);

  const clearAll = useCallback(() => {
    setPdfs([]);
  }, []);

  const recompressAll = useCallback(async () => {
    for (const pdf of pdfs) {
      setPdfs((prev) =>
        prev.map((p) => (p.id === pdf.id ? { ...p, status: "compressing" } : p))
      );

      const compressed = await compressPDF(pdf);

      setPdfs((prev) => prev.map((p) => (p.id === pdf.id ? compressed : p)));
    }

    toast.success("All PDFs recompressed");
  }, [pdfs, compressPDF]);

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

  const totalOriginalSize = pdfs.reduce((acc, p) => acc + p.originalSize, 0);
  const totalCompressedSize = pdfs.reduce(
    (acc, p) => acc + (p.compressedSize || 0),
    0
  );

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <div className="grid gap-8 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Settings2 className="h-5 w-5" />
                  Settings
                </CardTitle>
                <CardDescription>Compression options</CardDescription>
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
                    Server-side processing for better results
                  </p>
                )}

                {/* Compression Preset */}
                <div className="space-y-3">
                  <Label>Compression Preset</Label>
                  <Select
                    value={preset}
                    onValueChange={(value) =>
                      setPreset(value as CompressionPreset)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select preset" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="screen">Screen (Smallest)</SelectItem>
                      <SelectItem value="ebook">E-book</SelectItem>
                      <SelectItem value="default">
                        Default (Balanced)
                      </SelectItem>
                      <SelectItem value="printer">Printer</SelectItem>
                      <SelectItem value="prepress">
                        Prepress (Best Quality)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {presetDescriptions[preset]}
                  </p>
                </div>

                {/* Image Compression */}
                {useBackend && (
                  <div className="space-y-3">
                    <Label>Image Compression</Label>
                    <Select
                      value={imageCompression}
                      onValueChange={(value) =>
                        setImageCompression(value as ImageCompressionLevel)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">
                          None (Keep Original)
                        </SelectItem>
                        <SelectItem value="low">Low (~90% quality)</SelectItem>
                        <SelectItem value="medium">
                          Medium (~70% quality)
                        </SelectItem>
                        <SelectItem value="high">
                          High (~50% quality)
                        </SelectItem>
                        <SelectItem value="maximum">
                          Maximum (~30% quality)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Remove Metadata */}
                <div className="flex items-center justify-between">
                  <Label htmlFor="remove-metadata">Remove Metadata</Label>
                  <Switch
                    id="remove-metadata"
                    checked={removeMetadata}
                    onCheckedChange={setRemoveMetadata}
                  />
                </div>

                {pdfs.length > 0 && (
                  <>
                    <div className="space-y-2 pt-4 border-t">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Original</span>
                        <span className="font-medium">
                          {formatBytes(totalOriginalSize)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Compressed
                        </span>
                        <span className="font-medium text-emerald-500">
                          {formatBytes(totalCompressedSize)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm text-emerald-500">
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
                  "relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  multiple
                  onChange={(e) =>
                    e.target.files && handleFiles(e.target.files)
                  }
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 shadow-lg">
                    <Upload className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-medium">
                      Drop PDFs here or click to upload
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      PDF files up to 100MB
                    </p>
                  </div>
                </div>
              </div>

              {pdfs.length > 0 && (
                <div className="space-y-4">
                  {pdfs.map((pdf) => (
                    <Card key={pdf.id}>
                      <div className="flex items-center gap-4 p-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                          <FileText className="h-6 w-6 text-red-600 dark:text-red-400" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">
                            {pdf.file.name}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <span>{formatBytes(pdf.originalSize)}</span>
                            {pdf.status === "compressing" ? (
                              <span className="flex items-center gap-1">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Compressing...
                              </span>
                            ) : pdf.status === "done" ? (
                              <>
                                <span>→</span>
                                <span className="text-emerald-500">
                                  {formatBytes(pdf.compressedSize)}
                                </span>
                                <Badge
                                  variant="secondary"
                                  className="bg-emerald-500/10 text-emerald-500"
                                >
                                  -
                                  {getSavingsPercentage(
                                    pdf.originalSize,
                                    pdf.compressedSize
                                  )}
                                  %
                                </Badge>
                                {pdf.pageCount && (
                                  <span className="text-xs">
                                    {pdf.pageCount} pages
                                  </span>
                                )}
                              </>
                            ) : pdf.status === "error" ? (
                              <span className="flex items-center gap-1 text-destructive">
                                <AlertCircle className="h-3 w-3" />
                                {pdf.error}
                              </span>
                            ) : (
                              <span>Pending</span>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 gap-2">
                          {pdf.status === "done" && (
                            <>
                              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => downloadPdf(pdf)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removePdf(pdf.id)}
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
