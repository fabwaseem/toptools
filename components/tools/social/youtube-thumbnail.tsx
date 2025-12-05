"use client";

import { useState } from "react";
import { Youtube, Download, Copy, Check, Link2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ThumbnailQuality {
  name: string;
  url: string;
  width: number;
  height: number;
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function getThumbnailUrls(videoId: string): ThumbnailQuality[] {
  return [
    {
      name: "Max Resolution",
      url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      width: 1280,
      height: 720,
    },
    {
      name: "Standard",
      url: `https://img.youtube.com/vi/${videoId}/sddefault.jpg`,
      width: 640,
      height: 480,
    },
    {
      name: "High Quality",
      url: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      width: 480,
      height: 360,
    },
    {
      name: "Medium Quality",
      url: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
      width: 320,
      height: 180,
    },
    {
      name: "Default",
      url: `https://img.youtube.com/vi/${videoId}/default.jpg`,
      width: 120,
      height: 90,
    },
  ];
}

export function YoutubeThumbnail() {
  const [url, setUrl] = useState("");
  const [videoId, setVideoId] = useState<string | null>(null);
  const [thumbnails, setThumbnails] = useState<ThumbnailQuality[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const handleExtract = () => {
    const id = extractVideoId(url);
    if (!id) {
      toast.error("Invalid YouTube URL");
      return;
    }
    setVideoId(id);
    setThumbnails(getThumbnailUrls(id));
    toast.success("Thumbnails extracted");
  };

  const copyUrl = async (thumbnailUrl: string) => {
    await navigator.clipboard.writeText(thumbnailUrl);
    setCopied(thumbnailUrl);
    toast.success("URL copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const downloadThumbnail = async (thumbnail: ThumbnailQuality) => {
    try {
      const response = await fetch(thumbnail.url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `youtube-thumbnail-${videoId}-${thumbnail.name
        .toLowerCase()
        .replace(/\s+/g, "-")}.jpg`;
      a.click();

      URL.revokeObjectURL(blobUrl);
      toast.success(`Downloaded ${thumbnail.name}`);
    } catch {
      toast.error("Failed to download thumbnail");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleExtract();
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* URL Input */}
          <Card>
            <CardContent className="p-6">
              <Label htmlFor="url">YouTube Video URL</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="flex-1"
                />
                <Button onClick={handleExtract}>
                  <Link2 className="h-4 w-4 mr-2" />
                  Extract
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Supports youtube.com, youtu.be, and YouTube Shorts URLs
              </p>
            </CardContent>
          </Card>

          {/* Thumbnails */}
          {thumbnails.length > 0 && (
            <div className="space-y-6">
              {/* Preview */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    Preview (Max Resolution)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnails[0].url}
                    alt="YouTube Thumbnail"
                    className="w-full rounded-lg shadow-lg"
                    onError={(e) => {
                      // Fallback to HQ if maxres not available
                      (e.target as HTMLImageElement).src = thumbnails[2].url;
                    }}
                  />
                </CardContent>
              </Card>

              {/* All Qualities */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Available Qualities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {thumbnails.map((thumb) => (
                      <div
                        key={thumb.name}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumb.url}
                            alt={thumb.name}
                            className="w-24 h-auto rounded"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display =
                                "none";
                            }}
                          />
                          <div>
                            <p className="font-medium">{thumb.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {thumb.width} × {thumb.height}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyUrl(thumb.url)}
                          >
                            {copied === thumb.url ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => downloadThumbnail(thumb)}
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">
                About YouTube Thumbnails
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  • Max Resolution (1280×720) may not be available for all
                  videos
                </li>
                <li>
                  • Standard and High Quality are available for most videos
                </li>
                <li>• Thumbnails are provided by YouTube&apos;s public API</li>
                <li>• Downloaded thumbnails are for personal use only</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
