"use client";

import { useState, useMemo } from "react";
import { RefreshCw, Copy, Check, Trash2, ArrowLeftRight } from "lucide-react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function YAMLJSONConverterPage() {
  const [mode, setMode] = useState<"yaml-to-json" | "json-to-yaml">("yaml-to-json");
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const convert = useMemo(() => {
    if (!input.trim()) return "";

    try {
      setError(null);

      if (mode === "yaml-to-json") {
        // Simple YAML to JSON converter
        const lines = input.split("\n");
        const result: Record<string, any> = {};
        let currentPath: string[] = [];

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) continue;

          const indent = line.length - line.trimStart().length;
          const level = Math.floor(indent / 2);

          currentPath = currentPath.slice(0, level);
          const match = trimmed.match(/^([^:]+):\s*(.*)$/);
          if (match) {
            const key = match[1].trim();
            const value = match[2].trim();

            let target = result;
            for (const pathKey of currentPath) {
              if (!target[pathKey]) target[pathKey] = {};
              target = target[pathKey];
            }

            if (value === "" || value === "{}" || value === "[]") {
              target[key] = value === "[]" ? [] : {};
            } else if (value.match(/^-/)) {
              target[key] = [value.replace(/^-/, "").trim()];
            } else {
              target[key] = parseValue(value);
            }

            currentPath.push(key);
          }
        }

        return JSON.stringify(result, null, 2);
      } else {
        // JSON to YAML converter
        const json = JSON.parse(input);
        return jsonToYaml(json);
      }
    } catch (err: any) {
      setError(err.message);
      return "";
    }
  }, [input, mode]);

  const parseValue = (value: string): any => {
    if (value === "true") return true;
    if (value === "false") return false;
    if (value === "null") return null;
    if (value.match(/^\d+$/)) return parseInt(value);
    if (value.match(/^\d+\.\d+$/)) return parseFloat(value);
    if (value.startsWith('"') && value.endsWith('"')) {
      return value.slice(1, -1);
    }
    return value;
  };

  const jsonToYaml = (obj: any, indent = 0): string => {
    const spaces = "  ".repeat(indent);
    let yaml = "";

    if (Array.isArray(obj)) {
      for (const item of obj) {
        if (typeof item === "object" && item !== null) {
          yaml += spaces + "- " + jsonToYaml(item, indent + 1).trimStart() + "\n";
        } else {
          yaml += spaces + "- " + formatValue(item) + "\n";
        }
      }
    } else if (typeof obj === "object" && obj !== null) {
      for (const [key, value] of Object.entries(obj)) {
        if (typeof value === "object" && value !== null && !Array.isArray(value)) {
          yaml += spaces + key + ":\n";
          yaml += jsonToYaml(value, indent + 1);
        } else if (Array.isArray(value)) {
          yaml += spaces + key + ":\n";
          yaml += jsonToYaml(value, indent + 1);
        } else {
          yaml += spaces + key + ": " + formatValue(value) + "\n";
        }
      }
    }

    return yaml;
  };

  const formatValue = (value: any): string => {
    if (value === null) return "null";
    if (typeof value === "string") return value.includes(" ") ? `"${value}"` : value;
    return String(value);
  };

  const copyResult = async () => {
    if (!convert) return;
    try {
      await navigator.clipboard.writeText(convert);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const swap = () => {
    setInput(convert);
    setMode(mode === "yaml-to-json" ? "json-to-yaml" : "yaml-to-json");
  };

  const clear = () => {
    setInput("");
    setError(null);
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <RefreshCw className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                YAML ↔ JSON Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert between YAML and JSON formats
            </p>
          </div>

          {/* Mode Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Conversion Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="yaml-to-json">YAML → JSON</TabsTrigger>
                  <TabsTrigger value="json-to-yaml">JSON → YAML</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Converter */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "yaml-to-json" ? "YAML Input" : "JSON Input"}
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
                  placeholder={
                    mode === "yaml-to-json"
                      ? "name: John\nage: 30"
                      : '{"name": "John", "age": 30}'
                  }
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "yaml-to-json" ? "JSON Output" : "YAML Output"}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={swap}>
                      <ArrowLeftRight className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={copyResult} disabled={!convert}>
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
                {error ? (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ) : (
                  <Textarea
                    value={convert}
                    readOnly
                    className="min-h-[400px] font-mono text-sm bg-muted"
                    placeholder="Converted data will appear here..."
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
