"use client";

import { useState, useMemo } from "react";
import { Languages, Copy, Check, Trash2, ArrowLeftRight } from "lucide-react";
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

type UnicodeFormat = "unicode-escape" | "unicode-escape-upper" | "unicode-code-points";

export function UnicodeConverter() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"text-to-unicode" | "unicode-to-text">("text-to-unicode");
  const [format, setFormat] = useState<UnicodeFormat>("unicode-escape");
  const [copied, setCopied] = useState(false);

  const convert = useMemo(() => {
    if (!input.trim()) return "";

    try {
      if (mode === "text-to-unicode") {
        switch (format) {
          case "unicode-escape":
            return Array.from(input)
              .map((char) => {
                const code = char.charCodeAt(0);
                return code > 127
                  ? `\\u${code.toString(16).padStart(4, "0")}`
                  : char;
              })
              .join("");
          case "unicode-escape-upper":
            return Array.from(input)
              .map((char) => {
                const code = char.charCodeAt(0);
                return code > 127
                  ? `\\u${code.toString(16).padStart(4, "0").toUpperCase()}`
                  : char;
              })
              .join("");
          case "unicode-code-points":
            return Array.from(input)
              .map((char) => {
                const code = char.codePointAt(0) || 0;
                return `U+${code.toString(16).padStart(4, "0").toUpperCase()}`;
              })
              .join(" ");
          default:
            return "";
        }
      } else {
        // Unicode to text
        if (format === "unicode-code-points") {
          return input
            .split(/\s+/)
            .map((code) => {
              const num = parseInt(code.replace(/U\+/i, ""), 16);
              return String.fromCodePoint(num);
            })
            .join("");
        } else {
          // Handle \uXXXX format
          return input.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
            String.fromCharCode(parseInt(hex, 16))
          );
        }
      }
    } catch (error) {
      return "Invalid input";
    }
  }, [input, mode, format]);

  const copyResult = async () => {
    if (!convert) return;
    try {
      await navigator.clipboard.writeText(convert);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const swap = () => {
    setInput(convert);
    setMode(mode === "text-to-unicode" ? "unicode-to-text" : "text-to-unicode");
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
              <Languages className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Unicode Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert text to Unicode escape sequences
            </p>
          </div>

          {/* Mode Tabs */}
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as "text-to-unicode" | "unicode-to-text")}
          >
            <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto">
              <TabsTrigger value="text-to-unicode">Text → Unicode</TabsTrigger>
              <TabsTrigger value="unicode-to-text">Unicode → Text</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Format Selection */}
          {mode === "text-to-unicode" && (
            <Card>
              <CardHeader>
                <CardTitle>Output Format</CardTitle>
                <CardDescription>Choose Unicode format</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs
                  value={format}
                  onValueChange={(v) => setFormat(v as UnicodeFormat)}
                >
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="unicode-escape">\\uXXXX</TabsTrigger>
                    <TabsTrigger value="unicode-escape-upper">\\uXXXX (Upper)</TabsTrigger>
                    <TabsTrigger value="unicode-code-points">U+XXXX</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Input */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "text-to-unicode" ? "Text Input" : "Unicode Input"}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription>
                  {mode === "text-to-unicode"
                    ? "Enter text to convert to Unicode"
                    : "Enter Unicode escape sequences"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    mode === "text-to-unicode"
                      ? "Enter text..."
                      : format === "unicode-code-points"
                      ? "U+0048 U+0065 U+006C U+006C U+006F"
                      : "\\u0048\\u0065\\u006C\\u006C\\u006F"
                  }
                  className="min-h-[300px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            {/* Output */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "text-to-unicode" ? "Unicode Output" : "Text Output"}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={swap}>
                      <ArrowLeftRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyResult}
                      disabled={!convert}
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
                <CardDescription>Converted result</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={convert}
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
