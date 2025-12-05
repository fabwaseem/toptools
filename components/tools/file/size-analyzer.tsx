"use client";

import { useState, useRef } from "react";
import { BarChart3, Upload } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export function FileSizeAnalyzer() {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setFiles(selectedFiles);
      toast.success(`${selectedFiles.length} file(s) selected`);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  const averageSize = files.length > 0 ? totalSize / files.length : 0;
  const largestFile = files.reduce(
    (largest, file) => (file.size > largest.size ? file : largest),
    files[0] || null
  );
  const smallestFile = files.reduce(
    (smallest, file) => (file.size < smallest.size ? file : smallest),
    files[0] || null
  );

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <BarChart3 className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                File Size Analyzer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Analyze file sizes and statistics
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upload Files</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Select Files
                </Button>
              </div>
            </CardContent>
          </Card>

          {files.length > 0 && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">
                        Total Files
                      </Label>
                      <p className="text-2xl font-bold">{files.length}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">
                        Total Size
                      </Label>
                      <p className="text-2xl font-bold">
                        {formatFileSize(totalSize)}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">
                        Average Size
                      </Label>
                      <p className="text-2xl font-bold">
                        {formatFileSize(averageSize)}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">
                        Files Analyzed
                      </Label>
                      <p className="text-2xl font-bold">{files.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {largestFile && (
                <Card>
                  <CardHeader>
                    <CardTitle>Largest File</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{largestFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(largestFile.size)}
                        </p>
                      </div>
                      <Badge variant="destructive">Largest</Badge>
                    </div>
                  </CardContent>
                </Card>
              )}

              {smallestFile && (
                <Card>
                  <CardHeader>
                    <CardTitle>Smallest File</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{smallestFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(smallestFile.size)}
                        </p>
                      </div>
                      <Badge variant="default">Smallest</Badge>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>All Files</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="p-3 rounded border flex items-center justify-between"
                      >
                        <div>
                          <p className="text-sm font-medium">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {file.type || "Unknown type"}
                          </p>
                        </div>
                        <Badge variant="outline">
                          {formatFileSize(file.size)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
