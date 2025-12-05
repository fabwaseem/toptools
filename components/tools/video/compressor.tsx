"use client";

import { useState, useRef } from "react";
import { Minimize2, Upload, Download, Loader2 } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function VideoCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState([70]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type.startsWith("video/")) {
        setFile(selectedFile);
        toast.success("Video file selected");
      } else {
        toast.error("Please select a video file");
      }
    }
  };

  const compress = async () => {
    if (!file) {
      toast.error("Please select a video file");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      // Note: Video compression requires server-side API or FFmpeg.wasm
      // This is a placeholder implementation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProgress(i);
      }

      const originalSize = file.size;
      const compressionRatio = quality[0] / 100;
      const estimatedSize = Math.round(originalSize * compressionRatio);

      toast.success(
        `Video compression completed (simulated - requires server API)\nEstimated size: ${formatFileSize(estimatedSize)}`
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
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Minimize2 className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Video Compressor
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Compress and reduce video file size
            </p>
          </div>

          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Video</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {file ? "Change Video" : "Select Video File"}
                </Button>
                {file && (
                  <div className="mt-2 p-3 rounded border">
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)} • {file.type}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <Label>Quality: {quality[0]}%</Label>
                <Slider
                  value={quality}
                  onValueChange={setQuality}
                  min={10}
                  max={100}
                  step={5}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Lower quality = smaller file size
                </p>
              </div>

              <Button onClick={compress} disabled={loading || !file} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Minimize2 className="h-4 w-4 mr-2" />
                )}
                Compress Video
              </Button>

              {loading && (
                <div className="space-y-2">
                  <Progress value={progress} />
                  <p className="text-xs text-center text-muted-foreground">{progress}%</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Video Compression</AlertTitle>
            <AlertDescription>
              Video compression requires server-side processing using FFmpeg or similar tools.
              This tool demonstrates the interface. For production use, implement a backend API
              that handles video compression with configurable quality settings.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
