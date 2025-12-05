"use client";

import { useState, useRef } from "react";
import { Archive, Upload, Trash2, Download, File } from "lucide-react";
import toast from "react-hot-toast";
import JSZip from "jszip";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FileItem {
  file: File;
  path: string;
}

type CompressionLevel = "STORE" | "DEFLATE";

export function ZipCreator() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [zipName, setZipName] = useState("archive");
  const [compression, setCompression] = useState<CompressionLevel>("DEFLATE");
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    const newFiles: FileItem[] = [];
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      newFiles.push({
        file,
        path: file.name,
      });
    }

    setFiles((prev) => [...prev, ...newFiles]);
    toast.success(`Added ${newFiles.length} file(s)`);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const updatePath = (index: number, newPath: string) => {
    setFiles((prev) =>
      prev.map((item, i) => (i === index ? { ...item, path: newPath } : item))
    );
  };

  const createZip = async () => {
    if (files.length === 0) {
      toast.error("Add at least one file");
      return;
    }

    setIsCreating(true);

    try {
      const zip = new JSZip();

      for (const item of files) {
        const arrayBuffer = await item.file.arrayBuffer();
        zip.file(item.path, arrayBuffer, {
          compression: compression === "DEFLATE" ? "DEFLATE" : "STORE",
          compressionOptions:
            compression === "DEFLATE" ? { level: 6 } : undefined,
        });
      }

      const blob = await zip.generateAsync({
        type: "blob",
        compression: compression === "DEFLATE" ? "DEFLATE" : "STORE",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${zipName || "archive"}.zip`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success("ZIP created successfully!");
    } catch (error) {
      toast.error("Failed to create ZIP");
      console.error(error);
    } finally {
      setIsCreating(false);
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const totalSize = files.reduce((sum, item) => sum + item.file.size, 0);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Settings */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[200px]">
                  <Label htmlFor="zipName">Archive Name</Label>
                  <div className="flex items-center mt-1">
                    <Input
                      id="zipName"
                      value={zipName}
                      onChange={(e) => setZipName(e.target.value)}
                      placeholder="archive"
                      className="rounded-r-none"
                    />
                    <span className="px-3 py-2 bg-muted border border-l-0 rounded-r-md text-sm">
                      .zip
                    </span>
                  </div>
                </div>
                <div>
                  <Label>Compression</Label>
                  <Select
                    value={compression}
                    onValueChange={(v) => setCompression(v as CompressionLevel)}
                  >
                    <SelectTrigger className="mt-1 w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DEFLATE">Compressed</SelectItem>
                      <SelectItem value="STORE">No Compression</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upload Area */}
          <Card>
            <CardContent className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
              >
                <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                <p className="font-medium mb-1">Click to add files</p>
                <p className="text-sm text-muted-foreground">
                  Or drag and drop files here
                </p>
              </div>
            </CardContent>
          </Card>

          {/* File List */}
          {files.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Files ({files.length}) - {formatSize(totalSize)}
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFiles([])}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {files.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-muted rounded-lg"
                    >
                      <File className="h-5 w-5 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <Input
                          value={item.path}
                          onChange={(e) => updatePath(index, e.target.value)}
                          className="h-8 text-sm"
                          placeholder="path/to/file.ext"
                        />
                      </div>
                      <span className="text-sm text-muted-foreground shrink-0">
                        {formatSize(item.file.size)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Create Button */}
          <Button
            onClick={createZip}
            disabled={files.length === 0 || isCreating}
            className="w-full"
            size="lg"
          >
            {isCreating ? (
              <>Creating ZIP...</>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Create ZIP ({files.length} files)
              </>
            )}
          </Button>

          {/* Tips */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Tips</p>
              <ul className="list-disc list-inside space-y-1">
                <li>
                  Edit file paths to organize files into folders (e.g.,
                  &quot;images/photo.jpg&quot;)
                </li>
                <li>Use compressed mode for smaller file sizes</li>
                <li>All processing is done locally in your browser</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
