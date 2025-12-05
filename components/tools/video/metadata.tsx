"use client";

import { useState, useRef } from "react";
import { Info, Upload, Copy, Check } from "lucide-react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function VideoMetadataViewer() {
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<Record<string, string> | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type.startsWith("video/")) {
        setFile(selectedFile);
        const url = URL.createObjectURL(selectedFile);

        if (videoRef.current) {
          videoRef.current.src = url;
          videoRef.current.onloadedmetadata = () => {
            if (videoRef.current) {
              const video = videoRef.current;
              setMetadata({
                "File Name": selectedFile.name,
                "File Size": formatFileSize(selectedFile.size),
                "File Type": selectedFile.type,
                Duration: formatDuration(video.duration),
                "Video Width": `${video.videoWidth}px`,
                "Video Height": `${video.videoHeight}px`,
                "Aspect Ratio": `${video.videoWidth}:${video.videoHeight}`,
              });
            }
          };
        }

        toast.success("Video file selected");
      } else {
        toast.error("Please select a video file");
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    if (isNaN(seconds)) return "Unknown";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, "0")}:${s
        .toString()
        .padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const copyMetadata = async () => {
    if (!metadata) return;
    const text = Object.entries(metadata)
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Metadata copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Info className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Video Metadata Viewer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              View video file information and metadata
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
                  <div className="mt-2">
                    <video
                      ref={videoRef}
                      controls
                      className="w-full rounded border"
                      style={{ maxHeight: "400px" }}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Metadata Display */}
          {metadata && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Video Metadata</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyMetadata}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-2" />
                    ) : (
                      <Copy className="h-4 w-4 mr-2" />
                    )}
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {Object.entries(metadata).map(([key, value]) => (
                    <div key={key}>
                      <Label className="text-xs text-muted-foreground">
                        {key}
                      </Label>
                      <p className="font-medium">{value}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Video Metadata</AlertTitle>
            <AlertDescription>
              This tool displays basic video metadata available through the
              browser's Video API. For more detailed metadata (codec, bitrate,
              etc.), server-side processing with FFprobe or similar tools would
              be required.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
