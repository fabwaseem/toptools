"use client";

import { useState, useMemo } from "react";
import { Type, Copy, Check, Trash2, ArrowLeftRight } from "lucide-react";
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

export function ASCIIConverter() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"text-to-ascii" | "ascii-to-text">("text-to-ascii");
  const [copied, setCopied] = useState(false);

  const convert = useMemo(() => {
    if (!input.trim()) return "";

    try {
      if (mode === "text-to-ascii") {
        return Array.from(input)
          .map((char) => char.charCodeAt(0))
          .join(" ");
      } else {
        return input
          .split(/\s+/)
          .map((code) => String.fromCharCode(parseInt(code, 10)))
          .join("");
      }
    } catch (error) {
      return "Invalid input";
    }
  }, [input, mode]);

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
    setMode(mode === "text-to-ascii" ? "ascii-to-text" : "text-to-ascii");
  };

  const clear = () => {
    setInput("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container  px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Type className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                ASCII Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert text to ASCII codes and vice versa
            </p>
          </div>

          {/* Mode Tabs */}
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as "text-to-ascii" | "ascii-to-text")}
          >
            <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto">
              <TabsTrigger value="text-to-ascii">Text → ASCII</TabsTrigger>
              <TabsTrigger value="ascii-to-text">ASCII → Text</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Input */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "text-to-ascii" ? "Text Input" : "ASCII Codes"}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription>
                  {mode === "text-to-ascii"
                    ? "Enter text to convert to ASCII codes"
                    : "Enter ASCII codes (space-separated)"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    mode === "text-to-ascii"
                      ? "Enter text..."
                      : "72 101 108 108 111 (Hello)"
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
                    {mode === "text-to-ascii" ? "ASCII Codes" : "Text Output"}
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

          {/* ASCII Table Reference */}
          <Card>
            <CardHeader>
              <CardTitle>ASCII Reference Table</CardTitle>
              <CardDescription>Common ASCII codes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { code: 32, char: "Space" },
                  { code: 33, char: "!" },
                  { code: 48, char: "0" },
                  { code: 65, char: "A" },
                  { code: 97, char: "a" },
                  { code: 10, char: "Newline" },
                  { code: 13, char: "Carriage Return" },
                  { code: 9, char: "Tab" },
                ].map((item) => (
                  <div
                    key={item.code}
                    className="flex items-center justify-between p-2 rounded bg-muted/50 text-sm"
                  >
                    <span className="font-mono">{item.char}</span>
                    <span className="font-mono text-muted-foreground">
                      {item.code}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
