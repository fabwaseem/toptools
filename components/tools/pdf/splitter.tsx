"use client";

import { useState, useCallback, useRef } from "react";
import {
  Upload,
  Download,
  Trash2,
  FileText,
  Loader2,
  Split,
} from "lucide-react";
import toast from "react-hot-toast";
import { PDFDocument } from "pdf-lib";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
type SplitMode = "all" | "range" | "every";

export function PDFSplitter() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [splitMode, setSplitMode] = useState<SplitMode>("all");
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(1);
  const [everyN, setEveryN] = useState(1);
  const [isSplitting, setIsSplitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (selectedFile: File) => {
    if (selectedFile.type !== "application/pdf") {
      toast.error("Please select a valid PDF file");
      return;
    }

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const count = pdfDoc.getPageCount();

      setFile(selectedFile);
      setPageCount(count);
      setRangeEnd(count);
      toast.success(`PDF loaded: ${count} pages`);
    } catch {
      toast.error("Failed to load PDF");
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) handleFile(droppedFile);
    },
    [handleFile]
  );

  const splitPdf = useCallback(async () => {
    if (!file) return;

    setIsSplitting(true);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const baseName = file.name.replace(/\.pdf$/i, "");

      if (splitMode === "all") {
        // Split into individual pages
        for (let i = 0; i < pageCount; i++) {
          const newPdf = await PDFDocument.create();
          const [page] = await newPdf.copyPages(pdfDoc, [i]);
          newPdf.addPage(page);

          const pdfBytes = await newPdf.save();
          const blob = new Blob([new Uint8Array(pdfBytes)], {
            type: "application/pdf",
          });

          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${baseName}-page-${i + 1}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
        toast.success(`Split into ${pageCount} individual PDFs`);
      } else if (splitMode === "range") {
        // Extract page range
        const newPdf = await PDFDocument.create();
        const pageIndices = [];
        for (let i = rangeStart - 1; i < rangeEnd; i++) {
          pageIndices.push(i);
        }
        const pages = await newPdf.copyPages(pdfDoc, pageIndices);
        pages.forEach((page) => newPdf.addPage(page));

        const pdfBytes = await newPdf.save();
        const blob = new Blob([new Uint8Array(pdfBytes)], {
          type: "application/pdf",
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${baseName}-pages-${rangeStart}-${rangeEnd}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast.success(`Extracted pages ${rangeStart} to ${rangeEnd}`);
      } else if (splitMode === "every") {
        // Split every N pages
        let partNum = 1;
        for (let i = 0; i < pageCount; i += everyN) {
          const newPdf = await PDFDocument.create();
          const pageIndices = [];
          for (let j = i; j < Math.min(i + everyN, pageCount); j++) {
            pageIndices.push(j);
          }
          const pages = await newPdf.copyPages(pdfDoc, pageIndices);
          pages.forEach((page) => newPdf.addPage(page));

          const pdfBytes = await newPdf.save();
          const blob = new Blob([new Uint8Array(pdfBytes)], {
            type: "application/pdf",
          });

          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${baseName}-part-${partNum}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          partNum++;
        }
        toast.success(`Split into ${Math.ceil(pageCount / everyN)} parts`);
      }
    } catch (error) {
      toast.error("Failed to split PDF");
    } finally {
      setIsSplitting(false);
    }
  }, [file, pageCount, splitMode, rangeStart, rangeEnd, everyN]);

  const clearFile = useCallback(() => {
    setFile(null);
    setPageCount(0);
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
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
                  : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={(e) =>
                  e.target.files?.[0] && handleFile(e.target.files[0])
                }
                className="hidden"
              />
              <div className="flex flex-col items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 shadow-lg">
                  <Upload className="h-8 w-8 text-white" />
                </div>
                <div>
                  <p className="text-lg font-medium">
                    Drop a PDF here or click to upload
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Single PDF file
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                      <FileText className="h-6 w-6 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{file.name}</CardTitle>
                      <CardDescription>
                        {pageCount} pages • {formatBytes(file.size)}
                      </CardDescription>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={clearFile}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>Split Mode</Label>
                  <Select
                    value={splitMode}
                    onValueChange={(v) => setSplitMode(v as SplitMode)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        Split into individual pages
                      </SelectItem>
                      <SelectItem value="range">Extract page range</SelectItem>
                      <SelectItem value="every">Split every N pages</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {splitMode === "range" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>From Page</Label>
                      <Input
                        type="number"
                        value={rangeStart}
                        onChange={(e) =>
                          setRangeStart(
                            Math.max(
                              1,
                              Math.min(parseInt(e.target.value) || 1, pageCount)
                            )
                          )
                        }
                        min={1}
                        max={pageCount}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>To Page</Label>
                      <Input
                        type="number"
                        value={rangeEnd}
                        onChange={(e) =>
                          setRangeEnd(
                            Math.max(
                              rangeStart,
                              Math.min(parseInt(e.target.value) || 1, pageCount)
                            )
                          )
                        }
                        min={rangeStart}
                        max={pageCount}
                      />
                    </div>
                  </div>
                )}

                {splitMode === "every" && (
                  <div className="space-y-2">
                    <Label>Split every N pages</Label>
                    <Input
                      type="number"
                      value={everyN}
                      onChange={(e) =>
                        setEveryN(Math.max(1, parseInt(e.target.value) || 1))
                      }
                      min={1}
                    />
                    <p className="text-xs text-muted-foreground">
                      Will create {Math.ceil(pageCount / everyN)} PDF files
                    </p>
                  </div>
                )}

                <Button
                  onClick={splitPdf}
                  disabled={isSplitting}
                  className="w-full"
                >
                  {isSplitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="mr-2 h-4 w-4" />
                  )}
                  Split & Download
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
