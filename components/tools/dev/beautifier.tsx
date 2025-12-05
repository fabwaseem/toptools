"use client";

import { useState } from "react";
import { Code, Copy, Check, Trash2, ArrowLeftRight } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Language = "json" | "html" | "css" | "javascript" | "xml";

export function CodeBeautifier() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [language, setLanguage] = useState<Language>("json");
  const [copied, setCopied] = useState(false);

  const beautify = () => {
    if (!input.trim()) {
      toast.error("Please enter code to beautify");
      return;
    }

    try {
      let formatted = "";

      switch (language) {
        case "json":
          formatted = JSON.stringify(JSON.parse(input), null, 2);
          break;
        case "html":
          formatted = formatHTML(input);
          break;
        case "css":
          formatted = formatCSS(input);
          break;
        case "javascript":
          formatted = formatJS(input);
          break;
        case "xml":
          formatted = formatXML(input);
          break;
      }

      setOutput(formatted);
      toast.success("Code beautified");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
      setOutput("");
    }
  };

  const formatHTML = (html: string): string => {
    let formatted = "";
    let indent = 0;
    const tab = "  ";

    html.split(/>\s*</).forEach((node) => {
      if (node.match(/^\/\w/)) indent--;
      formatted += tab.repeat(Math.max(0, indent)) + "<" + node + ">\n";
      if (node.match(/^<?\w[^>]*[^\/]$/) && !node.startsWith("input")) indent++;
    });

    return formatted.substring(1, formatted.length - 2);
  };

  const formatCSS = (css: string): string => {
    return css
      .replace(/\s*{\s*/g, " {\n  ")
      .replace(/\s*}\s*/g, "\n}\n")
      .replace(/\s*;\s*/g, ";\n  ")
      .replace(/\n\s*\n/g, "\n");
  };

  const formatJS = (js: string): string => {
    // Simple JS formatting - for production, use a library like prettier
    return js
      .replace(/;/g, ";\n")
      .replace(/{/g, " {\n")
      .replace(/}/g, "\n}\n")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line)
      .join("\n");
  };

  const formatXML = (xml: string): string => {
    let formatted = "";
    let indent = 0;
    const tab = "  ";

    xml.split(/>\s*</).forEach((node) => {
      if (node.match(/^\/\w/)) indent--;
      formatted += tab.repeat(Math.max(0, indent)) + "<" + node + ">\n";
      if (node.match(/^<?\w[^>]*[^\/]$/)) indent++;
    });

    return formatted.substring(1, formatted.length - 2);
  };

  const copyResult = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const swap = () => {
    setInput(output);
    setOutput("");
  };

  const clear = () => {
    setInput("");
    setOutput("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Code className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Code Beautifier
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Format and beautify code in multiple languages
            </p>
          </div>

          {/* Language Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Language</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="json">JSON</SelectItem>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="css">CSS</SelectItem>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="xml">XML</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Converter */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Input Code</CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste your code here..."
                  className="min-h-[400px] font-mono text-sm"
                />
                <Button onClick={beautify} className="w-full mt-4">
                  Beautify Code
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Formatted Code</CardTitle>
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
                  value={output}
                  readOnly
                  className="min-h-[400px] font-mono text-sm bg-muted"
                  placeholder="Formatted code will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
