"use client";

import { useState } from "react";
import { Monitor, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const socialSizes = {
  Facebook: [
    { name: "Cover Photo", width: 1640, height: 859 },
    { name: "Profile Picture", width: 400, height: 400 },
    { name: "Post Image", width: 1200, height: 630 },
    { name: "Event Cover", width: 1920, height: 1080 },
  ],
  Instagram: [
    { name: "Profile Picture", width: 400, height: 400 },
    { name: "Square Post", width: 1080, height: 1080 },
    { name: "Portrait Post", width: 1080, height: 1350 },
    { name: "Landscape Post", width: 1080, height: 566 },
    { name: "Story", width: 1080, height: 1920 },
    { name: "Reels", width: 1080, height: 1920 },
  ],
  "Twitter/X": [
    { name: "Profile Picture", width: 400, height: 400 },
    { name: "Header Photo", width: 1500, height: 500 },
    { name: "Tweet Image", width: 1200, height: 675 },
  ],
  LinkedIn: [
    { name: "Profile Picture", width: 400, height: 400 },
    { name: "Cover Photo", width: 1584, height: 396 },
    { name: "Post Image", width: 1200, height: 627 },
    { name: "Company Logo", width: 300, height: 300 },
  ],
  YouTube: [
    { name: "Channel Banner", width: 2560, height: 1440 },
    { name: "Channel Icon", width: 800, height: 800 },
    { name: "Thumbnail", width: 1280, height: 720 },
  ],
  Pinterest: [
    { name: "Profile Picture", width: 400, height: 400 },
    { name: "Pin Image", width: 1000, height: 1500 },
    { name: "Board Cover", width: 222, height: 150 },
  ],
};

export function SocialMediaImageSizes() {
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const copySize = async (
    platform: string,
    size: { name: string; width: number; height: number }
  ) => {
    const text = `${platform} - ${size.name}: ${size.width} × ${size.height}px`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(`${platform}-${size.name}`);
      toast.success("Size copied");
      setTimeout(() => setCopied(null), 2000);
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
              <Monitor className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Social Media Image Sizes
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Reference for all social media image dimensions
            </p>
          </div>

          {/* Platforms */}
          {Object.entries(socialSizes).map(([platform, sizes]) => (
            <Card key={platform}>
              <CardHeader>
                <CardTitle>{platform}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {sizes.map((size) => (
                    <div
                      key={size.name}
                      className="p-4 rounded-lg border flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium">{size.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {size.width} × {size.height}px
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copySize(platform, size)}
                      >
                        {copied === `${platform}-${size.name}` ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
