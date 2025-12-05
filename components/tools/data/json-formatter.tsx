"use client";

import { useState } from "react";
import { Braces, Copy, Check, Trash2, Minimize2, Maximize2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

export function JSONFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [indentSize, setIndentSize] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const formatJSON = () => {
    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, indentSize);
      setOutput(formatted);
      setError(null);
      toast.success("JSON formatted");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const minifyJSON = () => {
    try {
      const parsed = JSON.parse(input);
      const minified = JSON.stringify(parsed);
      setOutput(minified);
      setError(null);
      toast.success("JSON minified");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const validateJSON = () => {
    try {
      JSON.parse(input);
      setError(null);
      toast.success("Valid JSON!");
    } catch (e) {
      setError((e as Error).message);
      toast.error("Invalid JSON");
    }
  };

  const copyOutput = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
    setOutput("");
    setError(null);
  };

  const sampleJSON = () => {
    setInput(JSON.stringify({
      name: "John Doe",
      age: 30,
      email: "john@example.com",
      address: {
        street: "123 Main St",
        city: "New York",
        country: "USA"
      },
      hobbies: ["reading", "gaming", "coding"],
      active: true
    }));
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex items-center gap-2">
                  <Label htmlFor="indent">Indent:</Label>
                  <Input
                    id="indent"
                    type="number"
                    min={1}
                    max={8}
                    value={indentSize}
                    onChange={(e) => setIndentSize(parseInt(e.target.value) || 2)}
                    className="w-16"
                  />
                  <span className="text-sm text-muted-foreground">spaces</span>
                </div>
                <div className="flex gap-2">
                  <Button onClick={formatJSON}>
                    <Maximize2 className="h-4 w-4 mr-2" />
                    Format
                  </Button>
                  <Button variant="outline" onClick={minifyJSON}>
                    <Minimize2 className="h-4 w-4 mr-2" />
                    Minify
                  </Button>
                  <Button variant="outline" onClick={validateJSON}>
                    Validate
                  </Button>
                  <Button variant="ghost" onClick={sampleJSON}>
                    Sample
                  </Button>
                  <Button variant="ghost" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Error */}
          {error && (
            <Card className="border-destructive">
              <CardContent className="p-4">
                <p className="text-destructive text-sm font-mono">{error}</p>
              </CardContent>
            </Card>
          )}

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <Label className="mb-2 block">Input JSON</Label>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder='{"key": "value"}'
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Output</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copyOutput}
                    disabled={!output}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <Textarea
                  value={output}
                  readOnly
                  className="min-h-[400px] font-mono text-sm bg-muted/50"
                  placeholder="Formatted JSON will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

