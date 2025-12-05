"use client";

import { useState, useRef } from "react";
import { FileText, Upload, Download, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function WordtoPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const isWordFile = selectedFile.name.endsWith(".doc") ||
                         selectedFile.name.endsWith(".docx") ||
                         selectedFile.type === "application/msword" ||
                         selectedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      if (isWordFile) {
        setFile(selectedFile);
        toast.success("Word file selected");
      } else {
        toast.error("Please select a Word document (.doc or .docx)");
      }
    }
  };

  const convert = async () => {
    if (!file) {
      toast.error("Please select a Word file");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      // Note: Word to PDF conversion requires server-side API or libraries
      // This is a placeholder implementation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProgress(i);
      }

      toast.success("Word document converted to PDF (simulated - requires server API)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <FileText className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Word to PDF
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert Word documents to PDF
            </p>
          </div>

          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Word Document</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {file ? "Change Document" : "Select Word File"}
                </Button>
                {file && (
                  <div className="mt-2 p-3 rounded border">
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                )}
              </div>

              <Button onClick={convert} disabled={loading || !file} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4 mr-2" />
                )}
                Convert to PDF
              </Button>

              {loading && (
                <div className="space-y-2">
                  <Progress value={progress} />
                  <p className="text-xs text-center text-muted-foreground">{progress}%</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Word to PDF Conversion</AlertTitle>
            <AlertDescription>
              Word to PDF conversion requires server-side processing using libraries like
              docx-pdf, libreoffice, or specialized conversion services. This tool demonstrates
              the interface. For production use, implement a backend API that handles Word
              to PDF conversion.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
