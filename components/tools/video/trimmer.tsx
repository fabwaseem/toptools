"use client";

import { useState, useRef } from "react";
import { Scissors, Upload, Download, Loader2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function VideoTrimmer() {
  const [file, setFile] = useState<File | null>(null);
  const [startTime, setStartTime] = useState("00:00:00");
  const [endTime, setEndTime] = useState("00:00:10");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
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
        }
        toast.success("Video file selected");
      } else {
        toast.error("Please select a video file");
      }
    }
  };

  const parseTime = (timeStr: string): number => {
    const parts = timeStr.split(":").map(Number);
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  };

  const formatTime = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const trim = async () => {
    if (!file) {
      toast.error("Please select a video file");
      return;
    }

    const start = parseTime(startTime);
    const end = parseTime(endTime);

    if (start >= end) {
      toast.error("End time must be after start time");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      // Note: Video trimming requires server-side API or FFmpeg.wasm
      // This is a placeholder implementation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProgress(i);
      }

      toast.success(`Video trimmed from ${startTime} to ${endTime} (simulated - requires server API)`);
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Scissors className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Video Trimmer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Cut and trim video files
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Start Time (HH:MM:SS)</Label>
                  <Input
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    placeholder="00:00:00"
                    className="mt-1 font-mono"
                  />
                </div>
                <div>
                  <Label>End Time (HH:MM:SS)</Label>
                  <Input
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    placeholder="00:00:10"
                    className="mt-1 font-mono"
                  />
                </div>
              </div>

              <Button onClick={trim} disabled={loading || !file} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Scissors className="h-4 w-4 mr-2" />
                )}
                Trim Video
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
            <AlertTitle>About Video Trimming</AlertTitle>
            <AlertDescription>
              Video trimming requires server-side processing using FFmpeg or similar tools.
              This tool demonstrates the interface. For production use, implement a backend API
              that handles video trimming based on start and end timestamps.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
