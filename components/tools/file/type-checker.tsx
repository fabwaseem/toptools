"use client";

import { useState, useCallback } from "react";
import { FileType, Upload, FileWarning, CheckCircle, Info } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FileInfo {
  name: string;
  size: number;
  type: string;
  extension: string;
  detectedType: string;
  isMatch: boolean;
  magicBytes: string;
}

// Magic bytes for common file types
const FILE_SIGNATURES: Record<
  string,
  { hex: string; type: string; extension: string }[]
> = {
  images: [
    { hex: "89504e47", type: "image/png", extension: "png" },
    { hex: "ffd8ff", type: "image/jpeg", extension: "jpg" },
    { hex: "47494638", type: "image/gif", extension: "gif" },
    { hex: "52494646", type: "image/webp", extension: "webp" },
    { hex: "424d", type: "image/bmp", extension: "bmp" },
    { hex: "49492a00", type: "image/tiff", extension: "tiff" },
    { hex: "4d4d002a", type: "image/tiff", extension: "tiff" },
    { hex: "00000100", type: "image/x-icon", extension: "ico" },
  ],
  documents: [
    { hex: "25504446", type: "application/pdf", extension: "pdf" },
    { hex: "504b0304", type: "application/zip", extension: "zip/docx/xlsx" },
    { hex: "d0cf11e0", type: "application/msword", extension: "doc/xls" },
  ],
  audio: [
    { hex: "494433", type: "audio/mpeg", extension: "mp3" },
    { hex: "fffb", type: "audio/mpeg", extension: "mp3" },
    { hex: "fff3", type: "audio/mpeg", extension: "mp3" },
    { hex: "52494646", type: "audio/wav", extension: "wav" },
    { hex: "4f676753", type: "audio/ogg", extension: "ogg" },
    { hex: "664c6143", type: "audio/flac", extension: "flac" },
  ],
  video: [
    { hex: "000000", type: "video/mp4", extension: "mp4" },
    { hex: "1a45dfa3", type: "video/webm", extension: "webm" },
    { hex: "52494646", type: "video/avi", extension: "avi" },
  ],
  archives: [
    { hex: "504b0304", type: "application/zip", extension: "zip" },
    { hex: "52617221", type: "application/x-rar", extension: "rar" },
    { hex: "1f8b08", type: "application/gzip", extension: "gz" },
    { hex: "377abcaf", type: "application/x-7z", extension: "7z" },
  ],
};

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function detectFileType(
  bytes: Uint8Array
): { type: string; extension: string } | null {
  const hex = bytesToHex(bytes.slice(0, 12));

  for (const category of Object.values(FILE_SIGNATURES)) {
    for (const sig of category) {
      if (hex.toLowerCase().startsWith(sig.hex.toLowerCase())) {
        return { type: sig.type, extension: sig.extension };
      }
    }
  }

  return null;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function FileTypeChecker() {
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const analyzeFile = useCallback(async (file: File) => {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer.slice(0, 12));
    const magicBytes = bytesToHex(bytes);

    const detected = detectFileType(bytes);
    const extension = file.name.split(".").pop()?.toLowerCase() || "";

    const info: FileInfo = {
      name: file.name,
      size: file.size,
      type: file.type || "unknown",
      extension,
      detectedType: detected?.type || "Unknown",
      isMatch:
        detected?.type === file.type ||
        (detected?.extension.includes(extension) ?? false),
      magicBytes: magicBytes.toUpperCase(),
    };

    setFileInfo(info);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) analyzeFile(file);
    },
    [analyzeFile]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) analyzeFile(file);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload Area */}
          <Card>
            <CardContent className="p-6">
              <div
                className={cn(
                  "border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50"
                )}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById("file-input")?.click()}
              >
                <input
                  type="file"
                  id="file-input"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-1">
                  Drop a file here or click to upload
                </p>
                <p className="text-sm text-muted-foreground">
                  We'll analyze the file to detect its true type
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {fileInfo && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  {fileInfo.isMatch ? (
                    <CheckCircle className="h-6 w-6 text-emerald-500" />
                  ) : (
                    <FileWarning className="h-6 w-6 text-amber-500" />
                  )}
                  <CardTitle className="text-lg">Analysis Results</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!fileInfo.isMatch && (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-sm">
                    <p className="font-medium text-amber-600 dark:text-amber-400">
                      ⚠️ File type mismatch detected
                    </p>
                    <p className="text-muted-foreground mt-1">
                      The file extension doesn't match its actual content type.
                    </p>
                  </div>
                )}

                <div className="grid gap-3">
                  <div className="flex justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-muted-foreground">File Name</span>
                    <span className="font-medium truncate ml-4">
                      {fileInfo.name}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-muted-foreground">File Size</span>
                    <span className="font-medium">
                      {formatFileSize(fileInfo.size)}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-muted-foreground">Extension</span>
                    <span className="font-mono">.{fileInfo.extension}</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-muted-foreground">
                      Reported MIME Type
                    </span>
                    <span className="font-mono text-sm">{fileInfo.type}</span>
                  </div>
                  <div
                    className={cn(
                      "flex justify-between p-3 rounded-lg",
                      fileInfo.isMatch ? "bg-emerald-500/10" : "bg-amber-500/10"
                    )}
                  >
                    <span className="text-muted-foreground">Detected Type</span>
                    <span className="font-mono text-sm font-medium">
                      {fileInfo.detectedType}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-muted-foreground">Magic Bytes</span>
                    <span className="font-mono text-sm">
                      {fileInfo.magicBytes.slice(0, 16)}...
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card>
            <CardContent className="p-6">
              <div className="flex gap-3">
                <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>
                    Files contain "magic bytes" at the beginning that identify
                    their true type, regardless of the file extension.
                  </p>
                  <p>
                    This tool reads those bytes to detect the actual file
                    format, which can reveal renamed or disguised files.
                  </p>
                  <p>
                    All processing happens in your browser – files are never
                    uploaded to any server.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
