"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  Trash2,
  FileText,
  Loader2,
  FileImage,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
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
import { Slider } from "@/components/ui/slider";
// Dynamically import pdf.js types
type PDFDocumentProxy = {
  numPages: number;
  getPage: (pageNum: number) => Promise<PDFPageProxy>;
};

type PDFPageProxy = {
  getViewport: (params: { scale: number }) => PDFPageViewport;
  render: (params: {
    canvasContext: CanvasRenderingContext2D;
    viewport: PDFPageViewport;
  }) => { promise: Promise<void> };
};

type PDFPageViewport = {
  width: number;
  height: number;
};

interface ConvertedPage {
  pageNum: number;
  imageUrl: string;
  blob: Blob;
}

export function PDFToImage() {
  const [file, setFile] = useState<File | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isConverting, setIsConverting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [convertedPages, setConvertedPages] = useState<ConvertedPage[]>([]);
  const [progress, setProgress] = useState(0);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [quality, setQuality] = useState(90);
  const [scale, setScale] = useState(2);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pdfjsLib, setPdfjsLib] = useState<typeof import("pdfjs-dist") | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load pdf.js dynamically on client side
  useEffect(() => {
    const loadPdfjs = async () => {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
      setPdfjsLib(pdfjs);
    };
    loadPdfjs();
  }, []);

  const renderPagePreview = useCallback(
    async (
      pdf: PDFDocumentProxy,
      pageNum: number,
      pdfjs: typeof import("pdfjs-dist")
    ) => {
      try {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1 });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) return;

        const previewScale = Math.min(
          400 / viewport.width,
          500 / viewport.height
        );
        const scaledViewport = page.getViewport({ scale: previewScale });

        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;

        await page.render({
          canvasContext: context,
          viewport: scaledViewport,
        }).promise;

        setPreviewUrl(canvas.toDataURL("image/png"));
      } catch (error) {
        console.error("Error rendering preview:", error);
      }
    },
    []
  );

  const loadPdf = useCallback(
    async (selectedFile: File) => {
      if (!pdfjsLib) {
        toast.error("PDF library is still loading, please try again");
        return;
      }

      if (selectedFile.type !== "application/pdf") {
        toast.error("Please select a valid PDF file");
        return;
      }

      setIsLoading(true);

      try {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        setFile(selectedFile);
        setPdfDoc(pdf as unknown as PDFDocumentProxy);
        setPageCount(pdf.numPages);
        setCurrentPage(1);
        setConvertedPages([]);
        setPreviewUrl(null);

        toast.success(`PDF loaded: ${pdf.numPages} pages`);

        // Render first page preview
        renderPagePreview(pdf as unknown as PDFDocumentProxy, 1, pdfjsLib);
      } catch (error) {
        console.error("Error loading PDF:", error);
        toast.error("Failed to load PDF");
      } finally {
        setIsLoading(false);
      }
    },
    [pdfjsLib, renderPagePreview]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) loadPdf(droppedFile);
    },
    [loadPdf]
  );

  const convertPageToImage = useCallback(
    async (pdf: PDFDocumentProxy, pageNum: number): Promise<ConvertedPage> => {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Could not get canvas context");

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({
        canvasContext: context,
        viewport,
      }).promise;

      const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
      const qualityValue = format === "jpeg" ? quality / 100 : undefined;

      return new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const imageUrl = URL.createObjectURL(blob);
              resolve({ pageNum, imageUrl, blob });
            } else {
              reject(new Error("Failed to create blob"));
            }
          },
          mimeType,
          qualityValue
        );
      });
    },
    [format, quality, scale]
  );

  const convertAllPages = async () => {
    if (!pdfDoc) return;

    setIsConverting(true);
    setProgress(0);
    setConvertedPages([]);

    const pages: ConvertedPage[] = [];

    try {
      for (let i = 1; i <= pageCount; i++) {
        const convertedPage = await convertPageToImage(pdfDoc, i);
        pages.push(convertedPage);
        setProgress(Math.round((i / pageCount) * 100));
      }

      setConvertedPages(pages);
      toast.success(`Converted ${pageCount} pages to ${format.toUpperCase()}`);
    } catch (error) {
      console.error("Error converting pages:", error);
      toast.error("Failed to convert some pages");
    } finally {
      setIsConverting(false);
    }
  };

  const convertCurrentPage = async () => {
    if (!pdfDoc) return;

    setIsConverting(true);

    try {
      const convertedPage = await convertPageToImage(pdfDoc, currentPage);
      setConvertedPages((prev) => {
        const existing = prev.filter((p) => p.pageNum !== currentPage);
        return [...existing, convertedPage].sort(
          (a, b) => a.pageNum - b.pageNum
        );
      });
      toast.success(`Page ${currentPage} converted`);
    } catch (error) {
      toast.error("Failed to convert page");
    } finally {
      setIsConverting(false);
    }
  };

  const downloadPage = (page: ConvertedPage) => {
    const a = document.createElement("a");
    a.href = page.imageUrl;
    const baseName = file?.name.replace(/\.pdf$/i, "") || "page";
    a.download = `${baseName}-page-${page.pageNum}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAllPages = () => {
    convertedPages.forEach((page) => {
      setTimeout(() => downloadPage(page), page.pageNum * 100);
    });
    toast.success(`Downloading ${convertedPages.length} images`);
  };

  const clearFile = () => {
    // Revoke object URLs
    convertedPages.forEach((page) => URL.revokeObjectURL(page.imageUrl));
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    setFile(null);
    setPdfDoc(null);
    setPageCount(0);
    setCurrentPage(1);
    setConvertedPages([]);
    setPreviewUrl(null);
    setProgress(0);
  };

  const goToPage = (pageNum: number) => {
    if (pageNum >= 1 && pageNum <= pageCount && pdfDoc && pdfjsLib) {
      setCurrentPage(pageNum);
      renderPagePreview(pdfDoc, pageNum, pdfjsLib);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      convertedPages.forEach((page) => URL.revokeObjectURL(page.imageUrl));
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div>
          {!file ? (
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
                  : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
                !pdfjsLib && "opacity-50 cursor-not-allowed"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={(e) =>
                  e.target.files?.[0] && loadPdf(e.target.files[0])
                }
                className="hidden"
                disabled={!pdfjsLib}
              />
              <div className="flex flex-col items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-500 shadow-lg">
                  {isLoading || !pdfjsLib ? (
                    <Loader2 className="h-8 w-8 text-white animate-spin" />
                  ) : (
                    <Upload className="h-8 w-8 text-white" />
                  )}
                </div>
                <div>
                  <p className="text-lg font-medium">
                    {!pdfjsLib
                      ? "Loading PDF library..."
                      : "Drop a PDF here or click to upload"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    PDF files only
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-3">
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="text-lg">Settings</CardTitle>
                  <CardDescription>Output options</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label>Image Format</Label>
                    <Select
                      value={format}
                      onValueChange={(v) => setFormat(v as "png" | "jpeg")}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="png">PNG (Lossless)</SelectItem>
                        <SelectItem value="jpeg">JPEG (Smaller)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {format === "jpeg" && (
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
                        step={10}
                      />
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Scale (DPI)</Label>
                      <span className="text-sm font-medium">
                        {scale}x ({scale * 72} DPI)
                      </span>
                    </div>
                    <Slider
                      value={[scale]}
                      onValueChange={([value]) => setScale(value)}
                      min={1}
                      max={4}
                      step={0.5}
                    />
                    <p className="text-xs text-muted-foreground">
                      Higher scale = better quality, larger file
                    </p>
                  </div>

                  <div className="pt-4 border-t space-y-2">
                    <Button
                      onClick={convertCurrentPage}
                      disabled={isConverting}
                      variant="outline"
                      className="w-full"
                    >
                      {isConverting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <ImageIcon className="mr-2 h-4 w-4" />
                      )}
                      Convert Page {currentPage}
                    </Button>
                    <Button
                      onClick={convertAllPages}
                      disabled={isConverting}
                      className="w-full"
                    >
                      {isConverting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <ImageIcon className="mr-2 h-4 w-4" />
                      )}
                      Convert All Pages
                    </Button>
                  </div>

                  {isConverting && (
                    <div className="space-y-2">
                      <Progress value={progress} />
                      <p className="text-xs text-center text-muted-foreground">
                        Converting... {progress}%
                      </p>
                    </div>
                  )}

                  <Button
                    variant="ghost"
                    onClick={clearFile}
                    className="w-full"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear & Start Over
                  </Button>
                </CardContent>
              </Card>

              <div className="lg:col-span-2 space-y-6">
                {/* PDF Info */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                          <FileText className="h-5 w-5 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                          <CardTitle className="text-base">
                            {file.name}
                          </CardTitle>
                          <CardDescription>
                            {formatBytes(file.size)} • {pageCount} pages
                          </CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                {/* Page Preview */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Page Preview</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => goToPage(currentPage - 1)}
                          disabled={currentPage <= 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm min-w-[80px] text-center">
                          Page {currentPage} / {pageCount}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => goToPage(currentPage + 1)}
                          disabled={currentPage >= pageCount}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-center min-h-[300px] bg-muted rounded-lg overflow-hidden">
                      {previewUrl ? (
                        <img
                          src={previewUrl}
                          alt={`Page ${currentPage}`}
                          className="max-w-full max-h-[400px] object-contain"
                        />
                      ) : (
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Converted Images */}
                {convertedPages.length > 0 && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">
                          Converted Images ({convertedPages.length})
                        </CardTitle>
                        <Button size="sm" onClick={downloadAllPages}>
                          <Download className="mr-1.5 h-4 w-4" />
                          Download All
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {convertedPages.map((page) => (
                          <div
                            key={page.pageNum}
                            className="group relative rounded-lg overflow-hidden border bg-muted"
                          >
                            <img
                              src={page.imageUrl}
                              alt={`Page ${page.pageNum}`}
                              className="w-full aspect-[3/4] object-contain"
                            />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => downloadPage(page)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="absolute bottom-2 left-2 right-2">
                              <Badge variant="secondary" className="text-xs">
                                Page {page.pageNum} •{" "}
                                {formatBytes(page.blob.size)}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
