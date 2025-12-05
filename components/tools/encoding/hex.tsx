"use client";

import { useState, useMemo } from "react";
import { Binary, Copy, Check, Trash2, ArrowLeftRight } from "lucide-react";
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
import { Input } from "@/components/ui/input";

type ConversionType = "hex-to-decimal" | "decimal-to-hex" | "hex-to-binary" | "binary-to-hex" | "hex-to-octal" | "octal-to-hex" | "text-to-hex" | "hex-to-text";

export function HexConverter() {
  const [input, setInput] = useState("");
  const [conversionType, setConversionType] = useState<ConversionType>("text-to-hex");
  const [copied, setCopied] = useState(false);

  const convert = useMemo(() => {
    if (!input.trim()) return "";

    try {
      switch (conversionType) {
        case "hex-to-decimal":
          return parseInt(input.replace(/^0x/, ""), 16).toString();
        case "decimal-to-hex":
          return `0x${parseInt(input).toString(16).toUpperCase()}`;
        case "hex-to-binary":
          return parseInt(input.replace(/^0x/, ""), 16).toString(2);
        case "binary-to-hex":
          return `0x${parseInt(input, 2).toString(16).toUpperCase()}`;
        case "hex-to-octal":
          return parseInt(input.replace(/^0x/, ""), 16).toString(8);
        case "octal-to-hex":
          return `0x${parseInt(input, 8).toString(16).toUpperCase()}`;
        case "text-to-hex":
          return Array.from(input)
            .map((char) => char.charCodeAt(0).toString(16).padStart(2, "0"))
            .join(" ");
        case "hex-to-text":
          return input
            .split(/\s+/)
            .map((hex) => String.fromCharCode(parseInt(hex, 16)))
            .join("");
        default:
          return "";
      }
    } catch (error) {
      return "Invalid input";
    }
  }, [input, conversionType]);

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
    if (conversionType.includes("hex-to")) {
      const newType = conversionType.replace("hex-to", "to-hex") as ConversionType;
      setConversionType(newType);
    } else if (conversionType.includes("to-hex")) {
      const newType = conversionType.replace("to-hex", "hex-to") as ConversionType;
      setConversionType(newType);
    }
    setInput(convert);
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
              <Binary className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Hex Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert between hex, decimal, binary, octal, and text
            </p>
          </div>

          {/* Conversion Type */}
          <Card>
            <CardHeader>
              <CardTitle>Conversion Type</CardTitle>
              <CardDescription>
                Select the type of conversion
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs
                value={conversionType}
                onValueChange={(v) => setConversionType(v as ConversionType)}
              >
                <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full">
                  <TabsTrigger value="text-to-hex">Text → Hex</TabsTrigger>
                  <TabsTrigger value="hex-to-text">Hex → Text</TabsTrigger>
                  <TabsTrigger value="decimal-to-hex">Decimal → Hex</TabsTrigger>
                  <TabsTrigger value="hex-to-decimal">Hex → Decimal</TabsTrigger>
                  <TabsTrigger value="binary-to-hex">Binary → Hex</TabsTrigger>
                  <TabsTrigger value="hex-to-binary">Hex → Binary</TabsTrigger>
                  <TabsTrigger value="octal-to-hex">Octal → Hex</TabsTrigger>
                  <TabsTrigger value="hex-to-octal">Hex → Octal</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Converter */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Input</CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription>
                  Enter {conversionType.includes("text") ? "text" : conversionType.includes("hex") ? "hexadecimal" : conversionType.includes("decimal") ? "decimal" : conversionType.includes("binary") ? "binary" : "octal"} value
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    conversionType === "text-to-hex"
                      ? "Enter text..."
                      : conversionType === "hex-to-text"
                      ? "Enter hex (e.g., 48 65 6C 6C 6F)"
                      : conversionType.includes("hex")
                      ? "Enter hex (with or without 0x)"
                      : conversionType.includes("decimal")
                      ? "Enter decimal number"
                      : conversionType.includes("binary")
                      ? "Enter binary number"
                      : "Enter octal number"
                  }
                  className="min-h-[200px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Output</CardTitle>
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
                  className="min-h-[200px] font-mono text-sm bg-muted"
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
