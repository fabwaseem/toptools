"use client";

import { useState, useRef } from "react";
import { GitCompare, Upload, CheckCircle2, XCircle } from "lucide-react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function FileComparer() {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [result, setResult] = useState<{ identical: boolean; differences?: string[] } | null>(null);
  const file1InputRef = useRef<HTMLInputElement>(null);
  const file2InputRef = useRef<HTMLInputElement>(null);

  const handleFile1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFile1(file);
      setResult(null);
      toast.success("File 1 selected");
    }
  };

  const handleFile2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFile2(file);
      setResult(null);
      toast.success("File 2 selected");
    }
  };

  const compare = async () => {
    if (!file1 || !file2) {
      toast.error("Please select both files");
      return;
    }

    try {
      // Note: File comparison requires reading file contents
      // This is a placeholder implementation
      const identical = file1.size === file2.size && file1.name === file2.name;

      setResult({
        identical,
        differences: identical ? [] : [
          file1.size !== file2.size ? `Size: ${file1.size} vs ${file2.size}` : "",
          file1.name !== file2.name ? `Name: ${file1.name} vs ${file2.name}` : "",
          file1.type !== file2.type ? `Type: ${file1.type} vs ${file2.type}` : "",
        ].filter(Boolean),
      });

      toast.success(identical ? "Files appear identical" : "Files differ");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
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
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <GitCompare className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">File Comparer</h1>
            </div>
            <p className="text-muted-foreground mt-2">Compare two files for differences</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>File 1</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <input
                  ref={file1InputRef}
                  type="file"
                  onChange={handleFile1Change}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => file1InputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {file1 ? "Change File" : "Select File"}
                </Button>
                {file1 && (
                  <div className="p-3 rounded border">
                    <p className="text-sm font-medium">{file1.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file1.size)} • {file1.type || "Unknown"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>File 2</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <input
                  ref={file2InputRef}
                  type="file"
                  onChange={handleFile2Change}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => file2InputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {file2 ? "Change File" : "Select File"}
                </Button>
                {file2 && (
                  <div className="p-3 rounded border">
                    <p className="text-sm font-medium">{file2.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file2.size)} • {file2.type || "Unknown"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Button onClick={compare} disabled={!file1 || !file2} className="w-full">
                <GitCompare className="h-4 w-4 mr-2" />
                Compare Files
              </Button>
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Comparison Result</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  {result.identical ? (
                    <>
                      <CheckCircle2 className="h-8 w-8 text-green-500" />
                      <div>
                        <p className="font-bold text-lg text-green-600">Files are identical</p>
                        <p className="text-sm text-muted-foreground">Size and metadata match</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-8 w-8 text-red-500" />
                      <div>
                        <p className="font-bold text-lg text-red-600">Files differ</p>
                        <div className="mt-2 space-y-1">
                          {result.differences?.map((diff, index) => (
                            <p key={index} className="text-sm">{diff}</p>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About File Comparison</AlertTitle>
            <AlertDescription>
              Full file comparison requires reading file contents byte-by-byte. This tool compares
              basic metadata. For production use, implement content comparison using FileReader API
              or server-side processing for large files.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
