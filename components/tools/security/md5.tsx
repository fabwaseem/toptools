"use client";

import { useState, useMemo } from "react";
import { Hash, Copy, Check, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import CryptoJS from "crypto-js";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function MD5Generator() {
  const [textInput, setTextInput] = useState("");
  const [fileInput, setFileInput] = useState<File | null>(null);
  const [hash, setHash] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"text" | "file">("text");

  const generateHash = () => {
    if (activeTab === "text") {
      if (!textInput.trim()) {
        toast.error("Please enter text");
        return;
      }
      const hashValue = CryptoJS.MD5(textInput).toString();
      setHash(hashValue);
      toast.success("MD5 hash generated");
    } else {
      if (!fileInput) {
        toast.error("Please select a file");
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
        const hashValue = CryptoJS.MD5(wordArray).toString();
        setHash(hashValue);
        toast.success("MD5 hash generated");
      };
      reader.readAsArrayBuffer(fileInput);
    }
  };

  const copyHash = async () => {
    if (!hash) return;
    try {
      await navigator.clipboard.writeText(hash);
      setCopied(true);
      toast.success("Hash copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setTextInput("");
    setFileInput(null);
    setHash("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Hash className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                MD5 Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate MD5 hash from text or file
            </p>
          </div>

          {/* Input Type */}
          <Card>
            <CardHeader>
              <CardTitle>Input Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "text" | "file")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="text">Text</TabsTrigger>
                  <TabsTrigger value="file">File</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>
                {activeTab === "text" ? "Text Input" : "File Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeTab === "text" ? (
                <Textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Enter text to hash..."
                  className="min-h-[200px] font-mono text-sm"
                />
              ) : (
                <div>
                  <input
                    type="file"
                    onChange={(e) => setFileInput(e.target.files?.[0] || null)}
                    className="hidden"
                    id="file-input"
                  />
                  <label
                    htmlFor="file-input"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                  >
                    <Upload className="h-8 w-8 mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      {fileInput ? fileInput.name : "Click to upload file"}
                    </p>
                  </label>
                </div>
              )}
              <Button onClick={generateHash} className="w-full">
                Generate MD5 Hash
              </Button>
            </CardContent>
          </Card>

          {/* Hash Result */}
          {hash && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>MD5 Hash</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copyHash}>
                      {copied ? (
                        <Check className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-background rounded-lg border font-mono text-sm break-all">
                  {hash}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
