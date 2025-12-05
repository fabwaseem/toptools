"use client";

import { useState, useRef } from "react";
import { Facebook, Upload, Download, Loader2 } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

const facebookCoverSize = { width: 1640, height: 859 };

export function FacebookCoverMaker() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type.startsWith("image/")) {
        setFile(selectedFile);
        toast.success("Image selected");
      } else {
        toast.error("Please select an image file");
      }
    }
  };

  const createCover = async () => {
    if (!file) {
      toast.error("Please select an image");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      // Note: Cover creation requires Canvas API or server-side processing
      // This is a placeholder implementation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProgress(i);
      }

      toast.success(
        `Facebook cover created (${facebookCoverSize.width}×${facebookCoverSize.height}px) (simulated - requires Canvas API)`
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
              <Facebook className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Facebook Cover Maker
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Create Facebook cover photos
            </p>
          </div>

          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Image</CardTitle>
              <CardDescription>
                Recommended size: {facebookCoverSize.width} ×{" "}
                {facebookCoverSize.height}px
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {file ? "Change Image" : "Select Image"}
                </Button>
                {file && (
                  <div className="mt-2 p-3 rounded border">
                    <p className="text-sm font-medium">{file.name}</p>
                  </div>
                )}
              </div>

              <Button
                onClick={createCover}
                disabled={loading || !file}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Facebook className="h-4 w-4 mr-2" />
                )}
                Create Cover
              </Button>

              {loading && (
                <div className="space-y-2">
                  <Progress value={progress} />
                  <p className="text-xs text-center text-muted-foreground">
                    {progress}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Facebook Cover Creation</AlertTitle>
            <AlertDescription>
              Cover creation can be done client-side using the Canvas API or
              server-side. This tool demonstrates the interface. For production
              use, implement Canvas-based image processing or a backend API that
              handles cover creation.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
