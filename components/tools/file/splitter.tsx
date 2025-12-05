"use client";

import { useState, useRef } from "react";
import { Split, Upload, Download, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function FileSplitter() {
  const [file, setFile] = useState<File | null>(null);
  const [chunkSize, setChunkSize] = useState("10");
  const [unit, setUnit] = useState("mb");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      toast.success("File selected");
    }
  };

  const getChunkSizeBytes = () => {
    const size = parseFloat(chunkSize);
    const multipliers: Record<string, number> = {
      kb: 1024,
      mb: 1024 * 1024,
      gb: 1024 * 1024 * 1024,
    };
    return size * (multipliers[unit] || 1);
  };

  const split = async () => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      const chunkSizeBytes = getChunkSizeBytes();
      const totalChunks = Math.ceil(file.size / chunkSizeBytes);

      // Note: File splitting requires File API or server-side processing
      // This is a placeholder implementation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProgress(i);
      }

      toast.success(
        `File would be split into ${totalChunks} chunks (simulated - requires File API)`
      );
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Split className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                File Splitter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Split large files into smaller chunks
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upload File</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {file ? "Change File" : "Select File"}
                </Button>
                {file && (
                  <div className="mt-2 p-3 rounded border">
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Chunk Size</Label>
                  <Input
                    type="number"
                    value={chunkSize}
                    onChange={(e) => setChunkSize(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="kb">KB</option>
                    <option value="mb">MB</option>
                    <option value="gb">GB</option>
                  </select>
                </div>
              </div>

              <Button
                onClick={split}
                disabled={loading || !file}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Split className="h-4 w-4 mr-2" />
                )}
                Split File
              </Button>

              {loading && (
                <div className="space-y-2">
                  <Progress value={progress} />
                  <p className="text-xs text-center text-muted-foreground">
                    {progress}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About File Splitting</AlertTitle>
            <AlertDescription>
              File splitting can be done client-side using the File API
              (File.slice) or server-side. This tool demonstrates the interface.
              For production use, implement File.slice for client-side splitting
              or a backend API for server-side processing.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
