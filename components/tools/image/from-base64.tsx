"use client";

import { useState } from "react";
import { ImagePlus, Upload, Download, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function Base64ToImage() {
  const [base64Input, setBase64Input] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const convert = () => {
    if (!base64Input.trim()) {
      toast.error("Enter Base64 string");
      return;
    }

    try {
      // Remove data URI prefix if present
      let base64 = base64Input.trim();
      if (base64.includes(",")) {
        base64 = base64.split(",")[1];
      }

      // Validate base64
      const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
      if (!base64Regex.test(base64)) {
        toast.error("Invalid Base64 string");
        return;
      }

      // Try to decode
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const blob = new Blob([bytes], { type: "image/png" });
      const url = URL.createObjectURL(blob);
      setImageUrl(url);
      toast.success("Image decoded");
    } catch (error) {
      toast.error(
        "Failed to decode Base64. Make sure it's a valid image Base64 string."
      );
    }
  };

  const copy = async () => {
    if (!imageUrl) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL("image/png");
        await navigator.clipboard.writeText(dataUrl);
        setCopied(true);
        toast.success("Copied to clipboard");
        setTimeout(() => setCopied(false), 2000);
      }
    };
    img.src = imageUrl;
  };

  const download = () => {
    if (!imageUrl) return;
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = "decoded-image.png";
    a.click();
    toast.success("Downloaded");
  };

  const clear = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setBase64Input("");
    setImageUrl(null);
  };

  const loadSample = () => {
    setBase64Input(
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    );
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Base64 String</Label>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={loadSample}>
                      Sample
                    </Button>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={base64Input}
                  onChange={(e) => setBase64Input(e.target.value)}
                  placeholder="Paste Base64 string here (with or without data URI prefix)..."
                  rows={6}
                  className="font-mono text-sm"
                />
              </div>

              <Button onClick={convert} className="w-full">
                <ImagePlus className="h-4 w-4 mr-2" />
                Convert to Image
              </Button>
            </CardContent>
          </Card>

          {/* Output */}
          {imageUrl && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label>Decoded Image</Label>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copy}>
                      {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button variant="outline" size="sm" onClick={download}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Decoded"
                  className="w-full rounded-lg border"
                />
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">How to use</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Paste a Base64 encoded image string</li>
                <li>
                  Can include or exclude the data URI prefix
                  (data:image/...;base64,)
                </li>
                <li>The tool will automatically detect and decode the image</li>
                <li>Download or copy the decoded image</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
