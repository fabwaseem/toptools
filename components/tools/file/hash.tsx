"use client";

import { useState, useRef } from "react";
import {
  Fingerprint,
  Upload,
  Copy,
  Check,
  Trash2,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";

interface HashResult {
  algorithm: string;
  hash: string;
}

async function computeHash(
  file: File,
  algorithm: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  const chunkSize = 1024 * 1024; // 1MB chunks
  const chunks = Math.ceil(file.size / chunkSize);

  // For Web Crypto API
  const subtle = crypto.subtle;

  if (file.size <= chunkSize) {
    // Small file - hash directly
    const buffer = await file.arrayBuffer();
    const hashBuffer = await subtle.digest(algorithm, buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Large file - we need to use incremental hashing
  // Unfortunately Web Crypto doesn't support incremental hashing directly
  // So we'll read the whole file but report progress
  const buffer = await file.arrayBuffer();
  if (onProgress) onProgress(100);

  const hashBuffer = await subtle.digest(algorithm, buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function FileHash() {
  const [file, setFile] = useState<File | null>(null);
  const [hashes, setHashes] = useState<HashResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setHashes([]);
    setIsProcessing(true);
    setProgress(0);

    try {
      const algorithms = [
        { name: "SHA-256", webCrypto: "SHA-256" },
        { name: "SHA-384", webCrypto: "SHA-384" },
        { name: "SHA-512", webCrypto: "SHA-512" },
        { name: "SHA-1", webCrypto: "SHA-1" },
      ];

      const results: HashResult[] = [];

      for (let i = 0; i < algorithms.length; i++) {
        const algo = algorithms[i];
        setProgress(((i + 0.5) / algorithms.length) * 100);

        const hash = await computeHash(selectedFile, algo.webCrypto, (p) =>
          setProgress(((i + p / 100) / algorithms.length) * 100)
        );

        results.push({ algorithm: algo.name, hash });
      }

      setHashes(results);
      toast.success("Hashes calculated");
    } catch (error) {
      toast.error("Error calculating hashes");
      console.error(error);
    } finally {
      setIsProcessing(false);
      setProgress(100);
    }
  };

  const copyHash = async (hash: string) => {
    await navigator.clipboard.writeText(hash);
    setCopied(hash);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = async () => {
    const text = hashes.map((h) => `${h.algorithm}: ${h.hash}`).join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("All hashes copied");
  };

  const clear = () => {
    setFile(null);
    setHashes([]);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    if (bytes < 1024 * 1024 * 1024)
      return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload Area */}
          <Card>
            <CardContent className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!file ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Select a file</p>
                  <p className="text-sm text-muted-foreground">
                    Click to browse or drag and drop
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-10 w-10 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </div>

                  {isProcessing && (
                    <div className="space-y-2">
                      <Progress value={progress} />
                      <p className="text-sm text-muted-foreground text-center">
                        Calculating hashes... {Math.round(progress)}%
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Hash Results */}
          {hashes.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Hash Results</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyAll}>
                    <Copy className="h-4 w-4 mr-1" />
                    Copy All
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {hashes.map((result) => (
                  <div key={result.algorithm} className="space-y-1">
                    <Label className="text-muted-foreground">
                      {result.algorithm}
                    </Label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 p-3 bg-muted rounded-lg text-sm font-mono break-all">
                        {result.hash}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyHash(result.hash)}
                      >
                        {copied === result.hash ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">About File Hashing</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <strong>SHA-256:</strong> Recommended for most use cases,
                  provides strong security
                </li>
                <li>
                  <strong>SHA-512:</strong> Even stronger but produces longer
                  hashes
                </li>
                <li>
                  <strong>SHA-1:</strong> Deprecated for security, but still
                  used for checksums
                </li>
                <li>
                  File hashes are calculated entirely in your browser - no data
                  is uploaded
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
