"use client";

import { useState } from "react";
import { Instagram, Download, Loader2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function InstagramPhotoDownloader() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const download = async () => {
    if (!url.trim()) {
      toast.error("Please enter an Instagram URL");
      return;
    }

    if (!url.includes("instagram.com")) {
      toast.error("Please enter a valid Instagram URL");
      return;
    }

    setLoading(true);

    try {
      // Note: Instagram downloading requires server-side API due to CORS and authentication
      // This is a placeholder implementation
      await new Promise((resolve) => setTimeout(resolve, 2000));

      toast.success("Download initiated (simulated - requires server API)");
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
              <Instagram className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Instagram Photo Downloader
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Download photos from Instagram posts
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Instagram URL</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Post URL</Label>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.instagram.com/p/..."
                  className="mt-1"
                />
              </div>

              <Button onClick={download} disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                Download Photo
              </Button>
            </CardContent>
          </Card>

          {/* Warning */}
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Important Notice</AlertTitle>
            <AlertDescription>
              Downloading content from Instagram may violate their Terms of Service.
              This tool is for educational purposes only. Always respect copyright and
              obtain proper permissions before downloading content.
            </AlertDescription>
          </Alert>

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Instagram Downloading</AlertTitle>
            <AlertDescription>
              Instagram downloading requires server-side API access due to CORS restrictions
              and authentication requirements. This tool demonstrates the interface.
              For production use, implement a backend API that handles Instagram content
              extraction (note: this may violate Instagram's Terms of Service).
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
