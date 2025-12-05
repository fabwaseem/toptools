"use client";

import { useState, useRef } from "react";
import { Scan, Upload, Camera } from "lucide-react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function QRCodeReader() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type.startsWith("image/")) {
        setFile(selectedFile);
        setResult("");
        toast.success("Image selected");
        // Note: QR code reading requires a library like 'jsqr' or 'qrcode-reader'
        // This is a placeholder
      } else {
        toast.error("Please select an image file");
      }
    }
  };

  const scanQRCode = async () => {
    if (!file) {
      toast.error("Please select an image");
      return;
    }

    // Note: QR code reading requires jsqr or similar library
    // This is a placeholder implementation
    setResult("QR code scanning requires jsqr library. Install with: npm install jsqr");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Scan className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                QR Code Reader
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Scan and decode QR codes from images
            </p>
          </div>

          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Upload QR Code Image</CardTitle>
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
                  <div className="mt-2">
                    <img
                      src={URL.createObjectURL(file)}
                      alt="QR Code"
                      className="max-w-full h-auto rounded border"
                      style={{ maxHeight: "400px" }}
                    />
                  </div>
                )}
              </div>

              <Button onClick={scanQRCode} disabled={!file} className="w-full">
                <Scan className="h-4 w-4 mr-2" />
                Scan QR Code
              </Button>
            </CardContent>
          </Card>

          {/* Result */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Decoded Content</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={result}
                  readOnly
                  className="min-h-[100px] font-mono"
                />
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About QR Code Reading</AlertTitle>
            <AlertDescription>
              QR code reading requires a library like 'jsqr' or 'qrcode-reader'.
              Install it with: npm install jsqr. For camera-based scanning, you'll
              also need access to the device camera API. This tool demonstrates
              the interface. For production use, integrate jsqr for image-based
              QR code scanning.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
