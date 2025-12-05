"use client";

import { useState, useCallback, useRef } from "react";
import {
  Upload,
  Download,
  Trash2,
  FileText,
  Loader2,
  Merge,
} from "lucide-react";
import toast from "react-hot-toast";
import { PDFDocument } from "pdf-lib";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
interface PDFFile {
  id: string;
  file: File;
  pageCount: number;
}

export function PDFMerger() {
  const [pdfs, setPdfs] = useState<PDFFile[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const pdfFiles = Array.from(files).filter(
      (file) => file.type === "application/pdf"
    );

    if (pdfFiles.length === 0) {
      toast.error("Please select valid PDF files");
      return;
    }

    const newPdfs: PDFFile[] = await Promise.all(
      pdfFiles.map(async (file) => {
        try {
          const arrayBuffer = await file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer);
          return {
            id: Math.random().toString(36).substring(7),
            file,
            pageCount: pdfDoc.getPageCount(),
          };
        } catch {
          return {
            id: Math.random().toString(36).substring(7),
            file,
            pageCount: 0,
          };
        }
      })
    );

    setPdfs((prev) => [...prev, ...newPdfs]);
    toast.success(`${pdfFiles.length} PDF(s) added`);
  }, []);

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

  const moveUp = useCallback((index: number) => {
    if (index === 0) return;
    setPdfs((prev) => {
      const newPdfs = [...prev];
      [newPdfs[index - 1], newPdfs[index]] = [
        newPdfs[index],
        newPdfs[index - 1],
      ];
      return newPdfs;
    });
  }, []);

  const moveDown = useCallback((index: number) => {
    setPdfs((prev) => {
      if (index === prev.length - 1) return prev;
      const newPdfs = [...prev];
      [newPdfs[index], newPdfs[index + 1]] = [
        newPdfs[index + 1],
        newPdfs[index],
      ];
      return newPdfs;
    });
  }, []);

  const mergePdfs = useCallback(async () => {
    if (pdfs.length < 2) {
      toast.error("Please add at least 2 PDFs to merge");
      return;
    }

    setIsMerging(true);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const pdf of pdfs) {
        const arrayBuffer = await pdf.file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pages = await mergedPdf.copyPages(
          pdfDoc,
          pdfDoc.getPageIndices()
        );
        pages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([mergedBytes as BlobPart], {
        type: "application/pdf",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "merged.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("PDFs merged successfully!");
    } catch (error) {
      toast.error("Failed to merge PDFs");
    } finally {
      setIsMerging(false);
    }
  }, [pdfs]);

  const clearAll = useCallback(() => {
    setPdfs([]);
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const totalPages = pdfs.reduce((acc, p) => acc + p.pageCount, 0);

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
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
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg">
                <Upload className="h-8 w-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-medium">
                  Drop PDFs here or click to upload
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Add multiple PDFs to merge them in order
                </p>
              </div>
            </div>
          </div>

          {pdfs.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      PDFs to Merge ({pdfs.length})
                    </CardTitle>
                    <CardDescription>
                      Drag to reorder • {totalPages} total pages
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={clearAll}>
                      <Trash2 className="mr-1.5 h-4 w-4" />
                      Clear
                    </Button>
                    <Button
                      size="sm"
                      onClick={mergePdfs}
                      disabled={isMerging || pdfs.length < 2}
                    >
                      {isMerging ? (
                        <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="mr-1.5 h-4 w-4" />
                      )}
                      Merge & Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {pdfs.map((pdf, index) => (
                    <div
                      key={pdf.id}
                      className="flex items-center gap-3 rounded-lg border bg-card p-3"
                    >
                      <div className="flex flex-col gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => moveUp(index)}
                          disabled={index === 0}
                        >
                          <span className="text-xs">↑</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => moveDown(index)}
                          disabled={index === pdfs.length - 1}
                        >
                          <span className="text-xs">↓</span>
                        </Button>
                      </div>

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                        <FileText className="h-5 w-5 text-red-600 dark:text-red-400" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-sm">
                          {pdf.file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {pdf.pageCount} pages • {formatBytes(pdf.file.size)}
                        </p>
                      </div>

                      <Badge variant="outline" className="shrink-0">
                        #{index + 1}
                      </Badge>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removePdf(pdf.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
