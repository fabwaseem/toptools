"use client";

import { useState } from "react";
import { Smartphone, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const platforms = {
  Facebook: { color: "bg-blue-600", icon: "📘" },
  Instagram: {
    color: "bg-gradient-to-br from-purple-600 to-pink-600",
    icon: "📷",
  },
  "Twitter/X": { color: "bg-black", icon: "🐦" },
  LinkedIn: { color: "bg-blue-700", icon: "💼" },
};

export function SocialPostPreview() {
  const [platform, setPlatform] = useState<keyof typeof platforms>("Facebook");
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Smartphone className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Social Post Preview
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Preview how posts will look on social media
            </p>
          </div>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Post Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Platform</Label>
                <Select
                  value={platform}
                  onValueChange={(v) =>
                    setPlatform(v as keyof typeof platforms)
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(platforms).map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Post Text</Label>
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter your post text..."
                  className="mt-1"
                  rows={4}
                />
              </div>

              <div>
                <Label>Image URL (optional)</Label>
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center">
                <div className="w-full max-w-sm border rounded-lg overflow-hidden bg-white">
                  {/* Platform Header */}
                  <div
                    className={`${platforms[platform].color} p-4 text-white flex items-center gap-2`}
                  >
                    <span className="text-2xl">{platforms[platform].icon}</span>
                    <span className="font-bold">{platform}</span>
                  </div>

                  {/* Post Content */}
                  <div className="p-4 space-y-3">
                    {/* Profile */}
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-gray-300"></div>
                      <div>
                        <p className="font-semibold text-sm">Your Name</p>
                        <p className="text-xs text-muted-foreground">
                          Just now
                        </p>
                      </div>
                    </div>

                    {/* Text */}
                    {text && (
                      <p className="text-sm whitespace-pre-wrap">{text}</p>
                    )}

                    {/* Image */}
                    {imageUrl && (
                      <div className="rounded overflow-hidden bg-gray-100 aspect-video flex items-center justify-center">
                        {imageUrl.startsWith("http") ? (
                          <img
                            src={imageUrl}
                            alt="Post"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <ImageIcon className="h-12 w-12 text-gray-400" />
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-4 pt-2 border-t text-xs text-muted-foreground">
                      <button>Like</button>
                      <button>Comment</button>
                      <button>Share</button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
