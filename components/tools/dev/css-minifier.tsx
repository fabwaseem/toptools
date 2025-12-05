"use client";

import { useState } from "react";
import { FileCode, Copy, Check, Download, Trash2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function CssMinifier() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState<{
    originalSize: number;
    minifiedSize: number;
    savedBytes: number;
    savedPercent: number;
  } | null>(null);

  const minify = () => {
    if (!input.trim()) {
      toast.error("Enter CSS to minify");
      return;
    }

    try {
      let minified = input
        // Remove comments
        .replace(/\/\*[\s\S]*?\*\//g, "")
        // Remove newlines and extra spaces
        .replace(/\s+/g, " ")
        // Remove space around special characters
        .replace(/\s*([{}:;,>+~])\s*/g, "$1")
        // Remove trailing semicolons before }
        .replace(/;}/g, "}")
        // Remove space after colons in selectors
        .replace(/:\s+/g, ":")
        // Remove leading/trailing whitespace
        .trim();

      setOutput(minified);

      const originalSize = new Blob([input]).size;
      const minifiedSize = new Blob([minified]).size;
      const savedBytes = originalSize - minifiedSize;
      const savedPercent = ((savedBytes / originalSize) * 100).toFixed(1);

      setStats({
        originalSize,
        minifiedSize,
        savedBytes,
        savedPercent: parseFloat(savedPercent),
      });

      toast.success(`Minified! Saved ${savedPercent}%`);
    } catch (error) {
      toast.error("Failed to minify CSS");
    }
  };

  const beautify = () => {
    if (!input.trim()) {
      toast.error("Enter CSS to beautify");
      return;
    }

    try {
      let beautified = input
        // Add newline after opening braces
        .replace(/{/g, " {\n  ")
        // Add newline and closing brace
        .replace(/}/g, "\n}\n\n")
        // Add newline after semicolons
        .replace(/;/g, ";\n  ")
        // Clean up extra newlines
        .replace(/\n\s*\n/g, "\n")
        // Clean up spaces before property
        .replace(/\n\s+\n/g, "\n")
        .trim();

      setOutput(beautified);
      setStats(null);
      toast.success("CSS beautified");
    } catch (error) {
      toast.error("Failed to beautify CSS");
    }
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const download = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/css" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "styles.min.css";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded");
  };

  const clear = () => {
    setInput("");
    setOutput("");
    setStats(null);
  };

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  const loadSample = () => {
    setInput(`.header {
  background-color: #333;
  padding: 20px;
  margin-bottom: 10px;
}

.header h1 {
  color: #fff;
  font-size: 24px;
  font-weight: bold;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Navigation styles */
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-link {
  color: #333;
  text-decoration: none;
  padding: 10px 15px;
  transition: color 0.3s ease;
}

.nav-link:hover {
  color: #007bff;
}`);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={loadSample}>
              Load Sample
            </Button>
            <Button variant="ghost" size="sm" onClick={clear}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Stats */}
          {stats && (
            <Card className="bg-green-500/10 border-green-500/20">
              <CardContent className="p-4">
                <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
                  <span>
                    Original: <strong>{formatBytes(stats.originalSize)}</strong>
                  </span>
                  <ArrowRight className="h-4 w-4" />
                  <span>
                    Minified: <strong>{formatBytes(stats.minifiedSize)}</strong>
                  </span>
                  <span className="text-green-600 dark:text-green-400 font-bold">
                    Saved {formatBytes(stats.savedBytes)} ({stats.savedPercent}%)
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Input CSS</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste your CSS here..."
                  className="font-mono text-sm min-h-[350px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Output</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={copy} disabled={!output}>
                      {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={download} disabled={!output}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={output}
                  readOnly
                  placeholder="Processed CSS will appear here..."
                  className="font-mono text-sm min-h-[350px]"
                />
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-4">
            <Button onClick={minify} className="flex-1">
              Minify CSS
            </Button>
            <Button onClick={beautify} variant="outline" className="flex-1">
              Beautify CSS
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

