"use client";

import { useState, useRef } from "react";
import { Film, Upload, Download, Loader2 } from "lucide-react";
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

export function VideotoGIF() {
  const [file, setFile] = useState<File | null>(null);
  const [fps, setFps] = useState([10]);
  const [width, setWidth] = useState([500]);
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

  const convert = async () => {
    if (!file) {
      toast.error("Please select a video file");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      // Note: Video to GIF conversion requires server-side API or FFmpeg.wasm
      // This is a placeholder implementation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProgress(i);
      }

      toast.success(
        `GIF created (simulated - requires server API)\nSettings: ${fps[0]} FPS, ${width[0]}px width`
      );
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
              <Film className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Video to GIF
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert video clips to animated GIFs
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
              </div>

              <div>
                <Label>FPS: {fps[0]}</Label>
                <Slider
                  value={fps}
                  onValueChange={setFps}
                  min={5}
                  max={30}
                  step={1}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Lower FPS = smaller file size
                </p>
              </div>

              <div>
                <Label>Width: {width[0]}px</Label>
                <Slider
                  value={width}
                  onValueChange={setWidth}
                  min={200}
                  max={800}
                  step={50}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Smaller width = smaller file size
                </p>
              </div>

              <Button onClick={convert} disabled={loading || !file} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Film className="h-4 w-4 mr-2" />
                )}
                Convert to GIF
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
            <AlertTitle>About Video to GIF Conversion</AlertTitle>
            <AlertDescription>
              Video to GIF conversion requires server-side processing using FFmpeg or similar tools.
              This tool demonstrates the interface. For production use, implement a backend API
              that handles video to GIF conversion with configurable FPS and dimensions.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
