"use client";

import { useState, useMemo } from "react";
import { Sparkles, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type FancyStyle =
  | "bold"
  | "italic"
  | "bold-italic"
  | "sans-serif"
  | "sans-serif-bold"
  | "sans-serif-italic"
  | "double-struck"
  | "monospace"
  | "script"
  | "fraktur"
  | "fullwidth"
  | "circled"
  | "squared"
  | "parenthesized"
  | "small-caps";

const STYLES: Record<FancyStyle, { label: string; transform: (char: string) => string }> = {
  bold: {
    label: "Bold",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 120205);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 120205);
      if (code >= 48 && code <= 57) return String.fromCharCode(code + 120734);
      return char;
    },
  },
  italic: {
    label: "Italic",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 120263);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 120263);
      return char;
    },
  },
  "bold-italic": {
    label: "Bold Italic",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 120315);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 120315);
      return char;
    },
  },
  "sans-serif": {
    label: "Sans Serif",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 120211);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 120211);
      if (code >= 48 && code <= 57) return String.fromCharCode(code + 120740);
      return char;
    },
  },
  "sans-serif-bold": {
    label: "Sans Serif Bold",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 120367);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 120367);
      if (code >= 48 && code <= 57) return String.fromCharCode(code + 120792);
      return char;
    },
  },
  "sans-serif-italic": {
    label: "Sans Serif Italic",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 120375);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 120375);
      return char;
    },
  },
  "double-struck": {
    label: "Double Struck",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 120159);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 120159);
      if (code >= 48 && code <= 57) return String.fromCharCode(code + 120688);
      return char;
    },
  },
  monospace: {
    label: "Monospace",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 33 && code <= 126) return String.fromCharCode(code + 9279);
      return char;
    },
  },
  script: {
    label: "Script",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 119743);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 119743);
      return char;
    },
  },
  fraktur: {
    label: "Fraktur",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 120095);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 120095);
      return char;
    },
  },
  fullwidth: {
    label: "Fullwidth",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 33 && code <= 126) return String.fromCharCode(code + 65248);
      return char;
    },
  },
  circled: {
    label: "Circled",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 9332);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 9328);
      if (code >= 48 && code <= 57) return String.fromCharCode(code + 9450);
      return char;
    },
  },
  squared: {
    label: "Squared",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 127280);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 127312);
      return char;
    },
  },
  parenthesized: {
    label: "Parenthesized",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(code + 127248);
      if (code >= 97 && code <= 122) return String.fromCharCode(code + 127280);
      if (code >= 48 && code <= 57) return String.fromCharCode(code + 9471);
      return char;
    },
  },
  "small-caps": {
    label: "Small Caps",
    transform: (char) => {
      const code = char.charCodeAt(0);
      if (code >= 97 && code <= 122) return String.fromCharCode(code - 32);
      return char;
    },
  },
};

export function FancyTextGenerator() {
  const [input, setInput] = useState("");
  const [selectedStyle, setSelectedStyle] = useState<FancyStyle>("bold");
  const [copied, setCopied] = useState(false);

  const fancyText = useMemo(() => {
    if (!input.trim()) return "";
    return Array.from(input)
      .map((char) => STYLES[selectedStyle].transform(char))
      .join("");
  }, [input, selectedStyle]);

  const copyResult = async () => {
    if (!fancyText) return;
    try {
      await navigator.clipboard.writeText(fancyText);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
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
              <Sparkles className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Fancy Text Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Create stylish text with fonts and symbols
            </p>
          </div>

          {/* Style Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Text Style</CardTitle>
              <CardDescription>Choose a fancy text style</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs
                value={selectedStyle}
                onValueChange={(v) => setSelectedStyle(v as FancyStyle)}
              >
                <TabsList className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 w-full h-auto">
                  {Object.entries(STYLES).map(([key, style]) => (
                    <TabsTrigger key={key} value={key} className="h-auto py-2">
                      {style.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Converter */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Input Text</CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription>Enter your text</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter text to convert..."
                  className="min-h-[200px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Fancy Text</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyResult}
                    disabled={!fancyText}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 mr-1" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy
                  </Button>
                </div>
                <CardDescription>{STYLES[selectedStyle].label} style</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={fancyText}
                  readOnly
                  className="min-h-[200px] font-mono text-sm bg-muted text-lg"
                  placeholder="Fancy text will appear here..."
                />
              </CardContent>
            </Card>
          </div>

          {/* Preview */}
          {fancyText && (
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
                <CardDescription>How your fancy text looks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-6 rounded-lg bg-muted text-center text-4xl font-bold">
                  {fancyText}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
