"use client";

import { useState, useMemo } from "react";
import { Shield, Copy, Check, Trash2, ArrowLeftRight } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Language = "javascript" | "html" | "json" | "regex" | "url";

export default function EscapeUnescapePage() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"escape" | "unescape">("escape");
  const [language, setLanguage] = useState<Language>("javascript");
  const [copied, setCopied] = useState(false);

  const process = useMemo(() => {
    if (!input.trim()) return "";

    try {
      if (mode === "escape") {
        switch (language) {
          case "javascript":
            return input
              .replace(/\\/g, "\\\\")
              .replace(/"/g, '\\"')
              .replace(/'/g, "\\'")
              .replace(/\n/g, "\\n")
              .replace(/\r/g, "\\r")
              .replace(/\t/g, "\\t");
          case "html":
            return input
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#39;");
          case "json":
            return JSON.stringify(input);
          case "regex":
            return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          case "url":
            return encodeURIComponent(input);
          default:
            return input;
        }
      } else {
        switch (language) {
          case "javascript":
            return input
              .replace(/\\n/g, "\n")
              .replace(/\\r/g, "\r")
              .replace(/\\t/g, "\t")
              .replace(/\\'/g, "'")
              .replace(/\\"/g, '"')
              .replace(/\\\\/g, "\\");
          case "html":
            return input
              .replace(/&quot;/g, '"')
              .replace(/&#39;/g, "'")
              .replace(/&lt;/g, "<")
              .replace(/&gt;/g, ">")
              .replace(/&amp;/g, "&");
          case "json":
            return JSON.parse(input);
          case "regex":
            return input.replace(/\\([.*+?^${}()|[\]\\])/g, "$1");
          case "url":
            return decodeURIComponent(input);
          default:
            return input;
        }
      }
    } catch (error: any) {
      return `Error: ${error.message}`;
    }
  }, [input, mode, language]);

  const copyResult = async () => {
    if (!process) return;
    try {
      await navigator.clipboard.writeText(process);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const swap = () => {
    setInput(process);
    setMode(mode === "escape" ? "unescape" : "escape");
  };

  const clear = () => {
    setInput("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Escape/Unescape
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Escape and unescape strings for various languages
            </p>
          </div>

          {/* Mode and Language */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Mode</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={mode} onValueChange={(v) => setMode(v as "escape" | "unescape")}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="escape">Escape</TabsTrigger>
                    <TabsTrigger value="unescape">Unescape</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Language</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={language} onValueChange={(v) => setLanguage(v as Language)}>
                  <TabsList className="grid w-full grid-cols-5 h-auto">
                    <TabsTrigger value="javascript" className="text-xs py-2">JS</TabsTrigger>
                    <TabsTrigger value="html" className="text-xs py-2">HTML</TabsTrigger>
                    <TabsTrigger value="json" className="text-xs py-2">JSON</TabsTrigger>
                    <TabsTrigger value="regex" className="text-xs py-2">Regex</TabsTrigger>
                    <TabsTrigger value="url" className="text-xs py-2">URL</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Converter */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "escape" ? "Original" : "Escaped"}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Enter text to ${mode}...`}
                  className="min-h-[300px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "escape" ? "Escaped" : "Unescaped"}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={swap}>
                      <ArrowLeftRight className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={copyResult}>
                      {copied ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={process}
                  readOnly
                  className="min-h-[300px] font-mono text-sm bg-muted"
                  placeholder="Result will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
