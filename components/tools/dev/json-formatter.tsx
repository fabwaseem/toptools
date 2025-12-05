"use client";

import { useState, useCallback } from "react";
import {
  Copy,
  Check,
  FileJson,
  Minimize2,
  Maximize2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn } from "@/lib/utils";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
export function JsonFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [indentation, setIndentation] = useState("2");
  const [error, setError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const formatJson = useCallback(() => {
    if (!input.trim()) {
      setOutput("");
      setError(null);
      setIsValid(null);
      return;
    }

    try {
      const parsed = JSON.parse(input);
      const spaces = indentation === "tab" ? "\t" : parseInt(indentation);
      const formatted = JSON.stringify(parsed, null, spaces);
      setOutput(formatted);
      setError(null);
      setIsValid(true);
      toast.success("JSON formatted successfully!");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Invalid JSON";
      setError(message);
      setOutput("");
      setIsValid(false);
    }
  }, [input, indentation]);

  const minifyJson = useCallback(() => {
    if (!input.trim()) {
      setOutput("");
      setError(null);
      setIsValid(null);
      return;
    }

    try {
      const parsed = JSON.parse(input);
      const minified = JSON.stringify(parsed);
      setOutput(minified);
      setError(null);
      setIsValid(true);
      toast.success("JSON minified successfully!");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Invalid JSON";
      setError(message);
      setOutput("");
      setIsValid(false);
    }
  }, [input]);

  const validateJson = useCallback(() => {
    if (!input.trim()) {
      setError(null);
      setIsValid(null);
      return;
    }

    try {
      JSON.parse(input);
      setError(null);
      setIsValid(true);
      toast.success("Valid JSON!");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Invalid JSON";
      setError(message);
      setIsValid(false);
    }
  }, [input]);

  const copyToClipboard = async () => {
    if (!output) return;

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    setError(null);
    setIsValid(null);
  };

  const loadSample = () => {
    const sample = {
      name: "TopTools",
      version: "1.0.0",
      description: "Free online tools for everyone",
      features: ["Image compression", "PDF editing", "Text transformation"],
      settings: {
        theme: "dark",
        language: "en",
        notifications: true,
      },
      stats: {
        users: 10000,
        tools: 17,
        rating: 4.9,
      },
    };
    setInput(JSON.stringify(sample));
    setOutput("");
    setError(null);
    setIsValid(null);
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap justify-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Label>Indentation:</Label>
              <Select value={indentation} onValueChange={setIndentation}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 spaces</SelectItem>
                  <SelectItem value="4">4 spaces</SelectItem>
                  <SelectItem value="tab">Tab</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={formatJson}>
              <Maximize2 className="mr-2 h-4 w-4" />
              Format
            </Button>
            <Button onClick={minifyJson} variant="outline">
              <Minimize2 className="mr-2 h-4 w-4" />
              Minify
            </Button>
            <Button onClick={validateJson} variant="outline">
              Validate
            </Button>
            <Button onClick={loadSample} variant="ghost">
              Load Sample
            </Button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-destructive">Invalid JSON</p>
                <p className="text-sm text-destructive/80 mt-1">{error}</p>
              </div>
            </div>
          )}

          {isValid === true && !error && (
            <div className="mb-6 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <p className="font-medium text-emerald-500">Valid JSON</p>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Input</CardTitle>
                <CardDescription>Paste your JSON here</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder='{"key": "value"}'
                  value={input}
                  onChange={(e) => handleInputChange(e.target.value)}
                  className={cn(
                    "min-h-[400px] resize-none font-mono text-sm",
                    error && "border-destructive"
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Output</CardTitle>
                    <CardDescription>Formatted result</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyToClipboard}
                    disabled={!output}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 mr-1" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={output}
                  readOnly
                  className="min-h-[400px] resize-none font-mono text-sm bg-muted"
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
