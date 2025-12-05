"use client";

import { useState, useRef } from "react";
import {
  Film,
  Upload,
  Download,
  Trash2,
  Plus,
  Play,
  Pause,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

interface ImageFrame {
  id: string;
  url: string;
  file: File;
}

export function GifMaker() {
  const [frames, setFrames] = useState<ImageFrame[]>([]);
  const [delay, setDelay] = useState(500);
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLImageElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFrames: ImageFrame[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file);
        newFrames.push({ id: Date.now().toString() + i, url, file });
      }
    }

    setFrames((prev) => [...prev, ...newFrames]);
    toast.success(`Added ${newFrames.length} frame(s)`);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFrame = (id: string) => {
    setFrames((prev) => {
      const item = prev.find((f) => f.id === id);
      if (item) URL.revokeObjectURL(item.url);
      return prev.filter((f) => f.id !== id);
    });
  };

  const createGif = async () => {
    if (frames.length < 2) {
      toast.error("Add at least 2 images to create a GIF");
      return;
    }

    toast.error(
      "GIF creation requires a library like gif.js. This is a UI placeholder."
    );
    // Note: Full GIF creation would require gif.js or similar library
    // For now, we'll create a simple animated preview using CSS
    setGifUrl(frames[0]?.url || null);
  };

  const download = () => {
    if (!gifUrl) return;
    toast.error(
      "GIF download requires server-side processing or gif.js library"
    );
  };

  const clear = () => {
    frames.forEach((f) => URL.revokeObjectURL(f.url));
    setFrames([]);
    setGifUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const moveFrame = (id: string, direction: "up" | "down") => {
    setFrames((prev) => {
      const index = prev.findIndex((f) => f.id === id);
      if (index === -1) return prev;
      if (direction === "up" && index === 0) return prev;
      if (direction === "down" && index === prev.length - 1) return prev;

      const newFrames = [...prev];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      [newFrames[index], newFrames[targetIndex]] = [
        newFrames[targetIndex],
        newFrames[index],
      ];
      return newFrames;
    });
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
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
              >
                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">Upload images</p>
                <p className="text-sm text-muted-foreground">
                  Select multiple images to create an animated GIF
                </p>
              </div>

              {frames.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label>Frames ({frames.length})</Label>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear All
                    </Button>
                  </div>
                  <div className="grid gap-2 grid-cols-4 sm:grid-cols-6">
                    {frames.map((frame, index) => (
                      <div key={frame.id} className="relative group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={frame.url}
                          alt={`Frame ${index + 1}`}
                          className="w-full h-20 object-cover rounded"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-white"
                            onClick={() => moveFrame(frame.id, "up")}
                            disabled={index === 0}
                          >
                            ↑
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-white"
                            onClick={() => moveFrame(frame.id, "down")}
                            disabled={index === frames.length - 1}
                          >
                            ↓
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => removeFrame(frame.id)}
                          >
                            ×
                          </Button>
                        </div>
                        <span className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-1 rounded">
                          {index + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Options */}
          {frames.length >= 2 && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <Label>Frame Delay: {delay}ms</Label>
                  <Slider
                    value={[delay]}
                    onValueChange={([v]) => setDelay(v)}
                    min={100}
                    max={2000}
                    step={100}
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Lower = faster animation
                  </p>
                </div>

                <Button onClick={createGif} className="w-full">
                  <Film className="h-4 w-4 mr-2" />
                  Create GIF
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Preview */}
          {gifUrl && frames.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label>GIF Preview</Label>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsPlaying(!isPlaying)}
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                    <Button variant="outline" size="sm" onClick={download}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={previewRef}
                    src={frames[0]?.url}
                    alt="GIF Preview"
                    className="w-full rounded-lg"
                    style={{
                      animation: isPlaying
                        ? `gifAnimation ${
                            (delay * frames.length) / 1000
                          }s steps(${frames.length}) infinite`
                        : "none",
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Note</p>
              <p>
                Full GIF creation requires a library like gif.js for client-side
                processing or server-side processing. This tool provides the UI
                framework. For production use, integrate gif.js or use a backend
                service.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <style jsx>{`
        @keyframes gifAnimation {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
