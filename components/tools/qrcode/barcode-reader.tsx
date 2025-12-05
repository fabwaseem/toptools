"use client";

import { useState, useCallback, useRef } from "react";
import { Scan, Copy, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { BrowserMultiFormatReader } from "@zxing/library";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { FileUploader } from "@/components/common/file-uploader";
import { formatFileSize } from "@/lib/utils";

export function BarcodeReader() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");
  const imgRef = useRef<HTMLImageElement | null>(null);

  const handleFileSelect = useCallback((files: File[]) => {
    const selectedFile = files[0];
    if (selectedFile) {
      // Clean up previous preview URL
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      setFile(selectedFile);
      setResult("");
      setError("");

      // Create preview URL
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);

      toast.success("Image selected");
    }
  }, [previewUrl]);

  const scanBarcode = async () => {
    if (!file || !previewUrl) {
      toast.error("Please select an image");
      return;
    }

    setIsScanning(true);
    setError("");
    setResult("");

    try {
      const codeReader = new BrowserMultiFormatReader();

      // Try to decode from image URL
      try {
        const decodedResult = await codeReader.decodeFromImageUrl(previewUrl);

        if (decodedResult && decodedResult.getText()) {
          const decodedText = decodedResult.getText();
          setResult(decodedText);
          toast.success("Barcode scanned successfully!");
        } else {
          setError("No barcode found in the image. Please ensure the image contains a clear, readable barcode.");
          toast.error("No barcode detected");
        }
      } catch (scanError: any) {
        console.error("Barcode scanning error:", scanError);

        // If URL decoding fails, try with image element
        const img = new Image();
        img.crossOrigin = "anonymous";

        await new Promise<void>((resolve, reject) => {
          img.onload = async () => {
            try {
              const decodedResult = await codeReader.decodeFromImageElement(img);

              if (decodedResult && decodedResult.getText()) {
                const decodedText = decodedResult.getText();
                setResult(decodedText);
                toast.success("Barcode scanned successfully!");
                resolve();
              } else {
                throw new Error("No barcode found");
              }
            } catch (err: any) {
              reject(err);
            }
          };

          img.onerror = () => {
            reject(new Error("Failed to load image"));
          };

          img.src = previewUrl;
        });
      }
    } catch (err: any) {
      console.error("Barcode reader error:", err);

      const errorMessage = err.message || "An error occurred while scanning the barcode";

      if (errorMessage.includes("No barcode found") || errorMessage.includes("NotFoundException")) {
        setError("No barcode found in the image. Please ensure the image contains a clear, readable barcode.");
      } else {
        setError("Failed to scan barcode. Please ensure the image is clear and contains a valid barcode format.");
      }

      toast.error("Failed to scan barcode");
    } finally {
      setIsScanning(false);
    }
  };

  const copyResult = async () => {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result);
      toast.success("Copied to clipboard");
    } catch (err) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const resetFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    setResult("");
    setError("");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Upload Section */}
          <FileUploader
            onFilesSelected={handleFileSelect}
            accept={["image/*", ".png", ".jpg", ".jpeg", ".webp", ".gif"]}
            multiple={false}
            title="Upload Barcode Image"
            description="Drag and drop an image or click to browse"
            helperText="Supports PNG, JPG, JPEG, WebP, GIF"
            wrapped
          />

          {/* Preview and Scan */}
          {file && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Image Preview</span>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="truncate max-w-[200px]">{file.name}</span>
                    <span className="text-xs">({formatFileSize(file.size)})</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {previewUrl && (
                  <div className="flex items-center justify-center p-4 bg-muted rounded-lg">
                    <img
                      ref={imgRef}
                      src={previewUrl}
                      alt="Barcode preview"
                      className="max-w-full h-auto rounded border max-h-[400px]"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    onClick={scanBarcode}
                    disabled={isScanning || !file}
                    className="flex-1"
                    size="lg"
                  >
                    {isScanning ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Scanning...
                      </>
                    ) : (
                      <>
                        <Scan className="h-5 w-5 mr-2" />
                        Scan Barcode
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={resetFile}
                    variant="outline"
                    disabled={isScanning}
                  >
                    Change Image
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <Info className="h-4 w-4" />
              <AlertTitle>Scan Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Result */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Decoded Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={result}
                  readOnly
                  className="min-h-[100px] font-mono"
                />
                <Button onClick={copyResult} variant="outline" className="w-full">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy to Clipboard
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Barcode Reading</AlertTitle>
            <AlertDescription>
              This tool can read various barcode formats including Code 128, Code 39,
              EAN-13, EAN-8, UPC-A, ITF-14, and more. For best results, use clear,
              high-contrast images with good lighting. Make sure the barcode is not
              distorted or partially obscured.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
