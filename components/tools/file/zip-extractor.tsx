"use client";

import { useState, useRef } from "react";
import {
  Archive,
  Upload,
  Download,
  File,
  Folder,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import JSZip from "jszip";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ZipEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  size: number;
  data?: JSZip.JSZipObject;
}

interface FolderNode {
  name: string;
  isOpen: boolean;
  children: (FolderNode | ZipEntry)[];
}

export function ZipExtractor() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [entries, setEntries] = useState<ZipEntry[]>([]);
  const [zipInstance, setZipInstance] = useState<JSZip | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".zip")) {
      toast.error("Please select a ZIP file");
      return;
    }

    setIsExtracting(true);

    try {
      const zip = await JSZip.loadAsync(file);
      setZipInstance(zip);
      setFileName(file.name);

      const zipEntries: ZipEntry[] = [];

      zip.forEach((relativePath, zipEntry) => {
        zipEntries.push({
          name: relativePath.split("/").filter(Boolean).pop() || relativePath,
          path: relativePath,
          isDirectory: zipEntry.dir,
          size: 0, // Size will be calculated when extracting
          data: zipEntry,
        });
      });

      // Sort: folders first, then alphabetically
      zipEntries.sort((a, b) => {
        if (a.isDirectory && !b.isDirectory) return -1;
        if (!a.isDirectory && b.isDirectory) return 1;
        return a.path.localeCompare(b.path);
      });

      setEntries(zipEntries);
      toast.success(`Loaded ${zipEntries.length} entries`);
    } catch (error) {
      toast.error("Failed to read ZIP file");
      console.error(error);
    } finally {
      setIsExtracting(false);
    }
  };

  const downloadFile = async (entry: ZipEntry) => {
    if (!entry.data || entry.isDirectory) return;

    try {
      const content = await entry.data.async("blob");
      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = entry.name;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${entry.name}`);
    } catch (error) {
      toast.error("Failed to download file");
    }
  };

  const downloadAll = async () => {
    if (!zipInstance || !fileName) return;

    try {
      const blob = await zipInstance.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded all files");
    } catch (error) {
      toast.error("Failed to download");
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "-";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const clear = () => {
    setFileName(null);
    setEntries([]);
    setZipInstance(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const totalSize = entries.reduce((sum, e) => sum + e.size, 0);
  const fileCount = entries.filter((e) => !e.isDirectory).length;
  const folderCount = entries.filter((e) => e.isDirectory).length;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload Area */}
          <Card>
            <CardContent className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!fileName ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Archive className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Upload a ZIP file</p>
                  <p className="text-sm text-muted-foreground">
                    Click to select or drag and drop
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Archive className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">{fileName}</p>
                      <p className="text-sm text-muted-foreground">
                        {fileCount} files, {folderCount} folders •{" "}
                        {formatSize(totalSize)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={downloadAll}>
                      <Download className="h-4 w-4 mr-2" />
                      Download All
                    </Button>
                    <Button variant="ghost" onClick={clear}>
                      Change File
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* File List */}
          {entries.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Contents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-[500px] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-card">
                      <tr className="border-b">
                        <th className="text-left py-2 px-3">Name</th>
                        <th className="text-right py-2 px-3">Size</th>
                        <th className="text-right py-2 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((entry, index) => (
                        <tr
                          key={index}
                          className="border-b hover:bg-muted/50 transition-colors"
                        >
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2">
                              {entry.isDirectory ? (
                                <Folder className="h-4 w-4 text-blue-500" />
                              ) : (
                                <File className="h-4 w-4 text-muted-foreground" />
                              )}
                              <span
                                className="truncate max-w-[300px]"
                                title={entry.path}
                              >
                                {entry.path}
                              </span>
                            </div>
                          </td>
                          <td className="text-right py-2 px-3 text-muted-foreground">
                            {formatSize(entry.size)}
                          </td>
                          <td className="text-right py-2 px-3">
                            {!entry.isDirectory && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => downloadFile(entry)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Loading */}
          {isExtracting && (
            <div className="text-center py-8">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p>Reading ZIP file...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
