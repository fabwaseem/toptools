"use client";

import { useState, useCallback } from "react";
import {
  Copy,
  Check,
  Binary,
  ArrowDownUp,
  Download,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileUploader } from "@/components/common/file-uploader";
import { formatFileSize } from "@/lib/utils";

const BASE64_PREVIEW_LENGTH = 500;

export function Base64EncoderDecoder() {
  const [textInput, setTextInput] = useState("");
  const [textOutput, setTextOutput] = useState("");
  const [fileInput, setFileInput] = useState<File | null>(null);
  const [fileOutput, setFileOutput] = useState("");
  const [showFullBase64, setShowFullBase64] = useState(false);
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const encodeText = useCallback(() => {
    if (!textInput.trim()) {
      setTextOutput("");
      return;
    }

    try {
      const encoded = btoa(unescape(encodeURIComponent(textInput)));
      setTextOutput(encoded);
      setError(null);
    } catch (e) {
      setError("Failed to encode text");
      toast.error("Failed to encode text");
    }
  }, [textInput]);

  const decodeText = useCallback(() => {
    if (!textInput.trim()) {
      setTextOutput("");
      return;
    }

    try {
      const decoded = decodeURIComponent(escape(atob(textInput)));
      setTextOutput(decoded);
      setError(null);
    } catch (e) {
      setError("Invalid Base64 string");
      toast.error("Invalid Base64 string");
    }
  }, [textInput]);

  const handleTextConvert = () => {
    if (mode === "encode") {
      encodeText();
    } else {
      decodeText();
    }
  };

  const handleFileSelect = useCallback((files: File[]) => {
    const file = files[0];
    if (!file) return;

    setFileInput(file);
    setShowFullBase64(false);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      setFileOutput(base64);
      toast.success("File converted to Base64!");
    };
    reader.onerror = () => {
      toast.error("Failed to read file");
      setFileInput(null);
      setFileOutput("");
    };
    reader.readAsDataURL(file);
  }, []);

  const downloadDecodedFile = () => {
    if (!textInput.trim()) return;

    try {
      const byteCharacters = atob(textInput);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray]);

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "decoded-file";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("File downloaded!");
    } catch (e) {
      toast.error("Invalid Base64 data");
    }
  };

  const swapContent = () => {
    setTextInput(textOutput);
    setTextOutput(textInput);
  };

  const copyToClipboard = async (text: string) => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setTextInput("");
    setTextOutput("");
    setFileInput(null);
    setFileOutput("");
    setShowFullBase64(false);
    setError(null);
    toast.success("Cleared");
  };

  const getBase64Preview = (base64: string) => {
    if (!base64) return "";
    if (showFullBase64 || base64.length <= BASE64_PREVIEW_LENGTH) {
      return base64;
    }
    return base64.substring(0, BASE64_PREVIEW_LENGTH) + "...";
  };

  const isBase64Truncated = (base64: string) => {
    return base64.length > BASE64_PREVIEW_LENGTH;
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8 max-w-7xl">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Binary className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Base64 Encoder/Decoder
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Encode and decode Base64 strings
            </p>
          </div>

          <Tabs defaultValue="text" className="space-y-6">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
              <TabsTrigger value="text">Text</TabsTrigger>
              <TabsTrigger value="file">File</TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="space-y-6">
              <div className="flex justify-center gap-4">
                <Button
                  variant={mode === "encode" ? "default" : "outline"}
                  onClick={() => setMode("encode")}
                >
                  Encode
                </Button>
                <Button
                  variant={mode === "decode" ? "default" : "outline"}
                  onClick={() => setMode("decode")}
                >
                  Decode
                </Button>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {mode === "encode" ? "Plain Text" : "Base64 Input"}
                        </CardTitle>
                        <CardDescription>
                          {mode === "encode"
                            ? "Enter text to encode"
                            : "Enter Base64 to decode"}
                        </CardDescription>
                      </div>
                      <Button variant="ghost" size="icon" onClick={clear}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder={
                        mode === "encode"
                          ? "Enter plain text..."
                          : "Enter Base64 string..."
                      }
                      value={textInput}
                      onChange={(e) => {
                        setTextInput(e.target.value);
                        setError(null);
                      }}
                      className="min-h-[300px] resize-none font-mono text-sm"
                    />
                    <div className="mt-4 flex gap-2">
                      <Button onClick={handleTextConvert} className="flex-1">
                        {mode === "encode" ? "Encode" : "Decode"}
                      </Button>
                      {mode === "decode" && (
                        <Button variant="outline" onClick={downloadDecodedFile}>
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {mode === "encode" ? "Base64 Output" : "Plain Text"}
                        </CardTitle>
                        <CardDescription>Result</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={swapContent}
                          disabled={!textOutput}
                        >
                          <ArrowDownUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(textOutput)}
                          disabled={!textOutput}
                        >
                          {copied ? (
                            <Check className="h-4 w-4 mr-1" />
                          ) : (
                            <Copy className="h-4 w-4 mr-1" />
                          )}
                          Copy
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      value={textOutput}
                      readOnly
                      className="min-h-[300px] resize-none font-mono text-sm bg-muted"
                    />
                    {error && (
                      <p className="mt-2 text-sm text-destructive">{error}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="file" className="space-y-6">
              <Card className="w-full">
                <CardHeader>
                  <CardTitle className="text-lg">File to Base64</CardTitle>
                  <CardDescription>
                    Convert any file to Base64 string
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FileUploader
                    onFilesSelected={handleFileSelect}
                    accept={[]}
                    multiple={false}
                    title="Upload File"
                    description="Drag and drop a file or click to browse"
                    helperText="Any file type supported"
                    wrapped={false}
                  />

                  {fileInput && (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
                          <div>
                            <p className="font-medium">{fileInput.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatFileSize(fileInput.size)}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setFileInput(null);
                              setFileOutput("");
                              setShowFullBase64(false);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {fileOutput && (
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">
                              Base64 Output
                            </CardTitle>
                            <CardDescription>
                              {fileOutput.length.toLocaleString()} characters
                            </CardDescription>
                          </div>
                          <div className="flex gap-2">
                            {isBase64Truncated(fileOutput) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setShowFullBase64(!showFullBase64)
                                }
                              >
                                {showFullBase64 ? (
                                  <>
                                    <EyeOff className="h-4 w-4 mr-1" />
                                    Show Less
                                  </>
                                ) : (
                                  <>
                                    <Eye className="h-4 w-4 mr-1" />
                                    Show Full
                                  </>
                                )}
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard(fileOutput)}
                            >
                              {copied ? (
                                <Check className="h-4 w-4 mr-1" />
                              ) : (
                                <Copy className="h-4 w-4 mr-1" />
                              )}
                              Copy All
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <Textarea
                          value={getBase64Preview(fileOutput)}
                          readOnly
                          className="min-h-[200px] max-h-[400px] resize-none font-mono text-xs bg-muted"
                        />
                        {isBase64Truncated(fileOutput) && !showFullBase64 && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Showing first{" "}
                            {BASE64_PREVIEW_LENGTH.toLocaleString()} characters.
                            Click "Show Full" to view all{" "}
                            {fileOutput.length.toLocaleString()} characters.
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
