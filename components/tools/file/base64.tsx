"use client";

import { useState, useRef } from "react";
import {
  FileCode,
  Upload,
  Copy,
  Check,
  Download,
  ArrowLeftRight,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Base64Tool() {
  const [textInput, setTextInput] = useState("");
  const [textOutput, setTextOutput] = useState("");
  const [fileBase64, setFileBase64] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileType, setFileType] = useState("");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Text encode/decode
  const encodeText = () => {
    if (!textInput.trim()) {
      toast.error("Enter text to encode");
      return;
    }
    try {
      const encoded = btoa(unescape(encodeURIComponent(textInput)));
      setTextOutput(encoded);
      toast.success("Text encoded to Base64");
    } catch (error) {
      toast.error("Failed to encode text");
    }
  };

  const decodeText = () => {
    if (!textInput.trim()) {
      toast.error("Enter Base64 to decode");
      return;
    }
    try {
      const decoded = decodeURIComponent(escape(atob(textInput)));
      setTextOutput(decoded);
      toast.success("Base64 decoded to text");
    } catch (error) {
      toast.error("Invalid Base64 string");
    }
  };

  // File handling
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(",")[1];
      setFileBase64(base64);
      setFileName(file.name);
      setFileType(file.type);
      toast.success("File converted to Base64");
    };
    reader.readAsDataURL(file);
  };

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadDecoded = () => {
    if (!fileBase64) return;

    try {
      const binary = atob(fileBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], {
        type: fileType || "application/octet-stream",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || "decoded-file";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("File downloaded");
    } catch (error) {
      toast.error("Failed to decode and download");
    }
  };

  const clearAll = () => {
    setTextInput("");
    setTextOutput("");
    setFileBase64("");
    setFileName("");
    setFileType("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getDataUri = (): string => {
    if (!fileBase64 || !fileType) return "";
    return `data:${fileType};base64,${fileBase64}`;
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          <Tabs defaultValue="text">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="text">Text</TabsTrigger>
              <TabsTrigger value="file">File</TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Text Base64</CardTitle>
                    <Button variant="ghost" size="sm" onClick={clearAll}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Input</Label>
                    <Textarea
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Enter text to encode or Base64 to decode..."
                      rows={5}
                      className="mt-1 font-mono text-sm"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={encodeText} className="flex-1">
                      Encode to Base64
                    </Button>
                    <Button
                      onClick={decodeText}
                      variant="outline"
                      className="flex-1"
                    >
                      Decode from Base64
                    </Button>
                  </div>

                  {textOutput && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <Label>Output</Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copy(textOutput)}
                        >
                          {copied ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <Textarea
                        value={textOutput}
                        readOnly
                        rows={5}
                        className="font-mono text-sm"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="file" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">File to Base64</CardTitle>
                    <Button variant="ghost" size="sm" onClick={clearAll}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileSelect}
                    className="hidden"
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                  >
                    <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                    <p className="font-medium mb-1">Upload a file</p>
                    <p className="text-sm text-muted-foreground">
                      Any file type supported
                    </p>
                  </div>

                  {fileBase64 && (
                    <>
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="font-medium">{fileName}</p>
                        <p className="text-sm text-muted-foreground">
                          Type: {fileType} • Base64 length:{" "}
                          {fileBase64.length.toLocaleString()} chars
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <Label>Base64 String</Label>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copy(fileBase64)}
                          >
                            {copied ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                        <Textarea
                          value={fileBase64}
                          readOnly
                          rows={6}
                          className="font-mono text-xs"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <Label>Data URI</Label>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copy(getDataUri())}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                        <Textarea
                          value={getDataUri()}
                          readOnly
                          rows={3}
                          className="font-mono text-xs"
                        />
                      </div>

                      <Button
                        onClick={downloadDecoded}
                        variant="outline"
                        className="w-full"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Decoded File
                      </Button>
                    </>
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
