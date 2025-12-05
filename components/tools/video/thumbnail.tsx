"use client";

import { useState, useRef } from "react";
import { Image, Upload, Download, Trash2, Play } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export function VideoThumbnail() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error("Please select a video file");
      return;
    }

    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setThumbnails([]);
  };

  const handleVideoLoad = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    const thumbnail = canvas.toDataURL("image/png");
    setThumbnails((prev) => [...prev, thumbnail]);
    toast.success("Thumbnail captured");
  };

  const captureMultiple = async (count: number) => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsProcessing(true);
    const video = videoRef.current;
    const interval = duration / (count + 1);
    const newThumbnails: string[] = [];

    for (let i = 1; i <= count; i++) {
      const time = interval * i;
      video.currentTime = time;

      await new Promise((resolve) => {
        video.onseeked = () => {
          const canvas = canvasRef.current!;
          const ctx = canvas.getContext("2d")!;
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);
          newThumbnails.push(canvas.toDataURL("image/png"));
          resolve(null);
        };
      });
    }

    setThumbnails((prev) => [...prev, ...newThumbnails]);
    setIsProcessing(false);
    toast.success(`Captured ${count} thumbnails`);
  };

  const handleTimeChange = (value: number[]) => {
    if (videoRef.current) {
      videoRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const downloadThumbnail = (thumbnail: string, index: number) => {
    const a = document.createElement("a");
    a.href = thumbnail;
    a.download = `thumbnail-${index + 1}.png`;
    a.click();
    toast.success("Downloaded");
  };

  const downloadAll = () => {
    thumbnails.forEach((thumb, index) => {
      setTimeout(() => {
        const a = document.createElement("a");
        a.href = thumb;
        a.download = `thumbnail-${index + 1}.png`;
        a.click();
      }, index * 100);
    });
    toast.success("Downloading all thumbnails");
  };

  const removeThumbnail = (index: number) => {
    setThumbnails((prev) => prev.filter((_, i) => i !== index));
  };

  const clear = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setThumbnails([]);
    setCurrentTime(0);
    setDuration(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload */}
          <Card>
            <CardContent className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!videoUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Upload a video</p>
                  <p className="text-sm text-muted-foreground">
                    MP4, WebM, MOV supported
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Video Preview</Label>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </div>

                  <video
                    ref={videoRef}
                    src={videoUrl}
                    onLoadedMetadata={handleVideoLoad}
                    onTimeUpdate={() =>
                      setCurrentTime(videoRef.current?.currentTime || 0)
                    }
                    className="w-full rounded-lg"
                    controls
                  />

                  {duration > 0 && (
                    <>
                      <div>
                        <Label className="mb-2 block">
                          Seek to frame: {formatTime(currentTime)} /{" "}
                          {formatTime(duration)}
                        </Label>
                        <Slider
                          value={[currentTime]}
                          onValueChange={handleTimeChange}
                          min={0}
                          max={duration}
                          step={0.1}
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button onClick={captureFrame}>
                          <Play className="h-4 w-4 mr-2" />
                          Capture Current Frame
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => captureMultiple(4)}
                          disabled={isProcessing}
                        >
                          Capture 4 Frames
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => captureMultiple(8)}
                          disabled={isProcessing}
                        >
                          Capture 8 Frames
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Thumbnails */}
          {thumbnails.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label>Captured Thumbnails ({thumbnails.length})</Label>
                  <Button variant="outline" size="sm" onClick={downloadAll}>
                    <Download className="h-4 w-4 mr-1" />
                    Download All
                  </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {thumbnails.map((thumb, index) => (
                    <div key={index} className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => downloadThumbnail(thumb, index)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeThumbnail(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <span className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        #{index + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Hidden Canvas */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
}
