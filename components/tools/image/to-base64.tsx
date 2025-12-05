"use client";

import { useState, useCallback } from "react";
import { Binary, Upload, Copy, Check, Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function ImageToBase64() {
  const [image, setImage] = useState<string | null>(null);
  const [base64, setBase64] = useState("");
  const [includeDataUri, setIncludeDataUri] = useState(true);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [mimeType, setMimeType] = useState("");
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      setFileName(file.name);
      setFileSize(file.size);
      setMimeType(file.type);

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setImage(dataUrl);

        // Extract base64 part
        const base64Data = dataUrl.split(",")[1];
        setBase64(base64Data);

        // Get image dimensions
        const img = new Image();
        img.onload = () => {
          setDimensions({ width: img.width, height: img.height });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const getOutput = () => {
    if (!base64) return "";
    return includeDataUri ? `data:${mimeType};base64,${base64}` : base64;
  };

  const copyToClipboard = async (type: "full" | "base64" | "html" | "css") => {
    let text = "";

    switch (type) {
      case "full":
        text = getOutput();
        break;
      case "base64":
        text = base64;
        break;
      case "html":
        text = `<img src="data:${mimeType};base64,${base64}" alt="${fileName}" />`;
        break;
      case "css":
        text = `background-image: url(data:${mimeType};base64,${base64});`;
        break;
    }

    await navigator.clipboard.writeText(text);
    setCopiedType(type);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedType(null), 2000);
  };

  const downloadText = () => {
    const blob = new Blob([getOutput()], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName.replace(/\.[^.]+$/, "")}-base64.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("File downloaded");
  };

  const clear = () => {
    setImage(null);
    setBase64("");
    setFileName("");
    setFileSize(0);
    setMimeType("");
    setDimensions({ width: 0, height: 0 });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload */}
          <Card>
            <CardContent className="p-6">
              <div
                className={cn(
                  "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors",
                  image
                    ? "border-primary/50 bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50"
                )}
                onClick={() => document.getElementById("image-input")?.click()}
              >
                <input
                  type="file"
                  id="image-input"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                {image ? (
                  <div className="space-y-4">
                    <img
                      src={image}
                      alt="Preview"
                      className="max-w-full max-h-[200px] mx-auto rounded-lg"
                    />
                    <p className="text-sm text-muted-foreground">
                      Click to upload a different image
                    </p>
                  </div>
                ) : (
                  <>
                    <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-lg font-medium mb-1">
                      Click to upload an image
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Supports PNG, JPG, GIF, WebP, SVG
                    </p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Info */}
          {image && (
            <div className="grid gap-4 sm:grid-cols-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground">File Size</p>
                  <p className="font-semibold">{formatFileSize(fileSize)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground">Dimensions</p>
                  <p className="font-semibold">
                    {dimensions.width} × {dimensions.height}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-semibold">
                    {mimeType.split("/")[1]?.toUpperCase()}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground">Base64 Size</p>
                  <p className="font-semibold">
                    {formatFileSize(base64.length)}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Output */}
          {base64 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Base64 Output</CardTitle>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        id="datauri"
                        checked={includeDataUri}
                        onCheckedChange={setIncludeDataUri}
                      />
                      <Label
                        htmlFor="datauri"
                        className="text-sm font-normal cursor-pointer"
                      >
                        Include data URI prefix
                      </Label>
                    </div>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={getOutput()}
                  readOnly
                  className="min-h-[150px] font-mono text-xs"
                />

                {/* Copy Buttons */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard("full")}
                  >
                    {copiedType === "full" ? (
                      <Check className="h-4 w-4 mr-1 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy Full
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard("base64")}
                  >
                    {copiedType === "base64" ? (
                      <Check className="h-4 w-4 mr-1 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy Base64 Only
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard("html")}
                  >
                    {copiedType === "html" ? (
                      <Check className="h-4 w-4 mr-1 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy as HTML
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard("css")}
                  >
                    {copiedType === "css" ? (
                      <Check className="h-4 w-4 mr-1 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy as CSS
                  </Button>
                  <Button variant="outline" size="sm" onClick={downloadText}>
                    <Download className="h-4 w-4 mr-1" />
                    Download .txt
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
