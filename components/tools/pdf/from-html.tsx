"use client";

import { useState } from "react";
import { Globe, Download, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function HTMLtoPDF() {
  const [mode, setMode] = useState<"url" | "html">("url");
  const [url, setUrl] = useState("");
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const convert = async () => {
    if (mode === "url" && !url.trim()) {
      toast.error("Please enter a URL");
      return;
    }
    if (mode === "html" && !html.trim()) {
      toast.error("Please enter HTML content");
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      // Note: HTML to PDF conversion requires server-side API or libraries like puppeteer
      // This is a placeholder implementation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setProgress(i);
      }

      toast.success("HTML converted to PDF (simulated - requires server API)");
      ("For production, implement server-side conversion using puppeteer or similar");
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
              <Globe className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                HTML to PDF
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert HTML pages or URLs to PDF
            </p>
          </div>

          {/* Mode Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Input Method</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={mode} onValueChange={(v) => setMode(v as "url" | "html")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="url">URL</TabsTrigger>
                  <TabsTrigger value="html">HTML Code</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>{mode === "url" ? "URL" : "HTML Content"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mode === "url" ? (
                <div>
                  <Label>Web Page URL</Label>
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="mt-1"
                  />
                </div>
              ) : (
                <div>
                  <Label>HTML Code</Label>
                  <Textarea
                    value={html}
                    onChange={(e) => setHtml(e.target.value)}
                    placeholder="<html>...</html>"
                    className="mt-1 font-mono"
                    rows={10}
                  />
                </div>
              )}

              <Button onClick={convert} disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Globe className="h-4 w-4 mr-2" />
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
            <AlertTitle>About HTML to PDF Conversion</AlertTitle>
            <AlertDescription>
              HTML to PDF conversion requires server-side processing using libraries like
              puppeteer, playwright, or headless Chrome. This tool demonstrates the interface.
              For production use, implement a backend API that handles HTML to PDF conversion.
              Note: Converting external URLs may require CORS handling or server-side rendering.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
