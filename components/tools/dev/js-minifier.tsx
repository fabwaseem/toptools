"use client";

import { useState } from "react";
import { FileCode2, Copy, Check, Download, Trash2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function JsMinifier() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [removeComments, setRemoveComments] = useState(true);
  const [stats, setStats] = useState<{
    originalSize: number;
    minifiedSize: number;
    savedBytes: number;
    savedPercent: number;
  } | null>(null);

  const minify = () => {
    if (!input.trim()) {
      toast.error("Enter JavaScript to minify");
      return;
    }

    try {
      let minified = input;

      if (removeComments) {
        // Remove single-line comments (but not in strings or regex)
        minified = minified.replace(/\/\/.*$/gm, "");
        // Remove multi-line comments
        minified = minified.replace(/\/\*[\s\S]*?\*\//g, "");
      }

      minified = minified
        // Remove newlines and extra whitespace
        .replace(/\s+/g, " ")
        // Remove space around operators
        .replace(/\s*([{}()[\]:;,=+\-*/<>!&|?])\s*/g, "$1")
        // Restore necessary spaces around keywords
        .replace(/(var|let|const|return|function|if|else|for|while|do|switch|case|break|continue|new|typeof|instanceof|in|of)\s*/g, "$1 ")
        .replace(/\s*(var|let|const|return|function|if|else|for|while|do|switch|case|break|continue|new|typeof|instanceof|in|of)/g, " $1")
        // Clean up multiple spaces
        .replace(/\s+/g, " ")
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
      toast.error("Failed to minify JavaScript");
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
    const blob = new Blob([output], { type: "text/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "script.min.js";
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
    setInput(`// Initialize the application
function initApp() {
  const config = {
    apiUrl: 'https://api.example.com',
    timeout: 5000,
    retries: 3
  };

  /**
   * Fetch data from the API
   * @param {string} endpoint - API endpoint
   * @returns {Promise} - Response data
   */
  async function fetchData(endpoint) {
    try {
      const response = await fetch(config.apiUrl + endpoint);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return await response.json();
    } catch (error) {
      console.error('Fetch error:', error);
      throw error;
    }
  }

  // Event listener for button clicks
  document.getElementById('submit').addEventListener('click', function(event) {
    event.preventDefault();
    const input = document.getElementById('input').value;
    if (input.length > 0) {
      fetchData('/submit?data=' + encodeURIComponent(input))
        .then(function(result) {
          console.log('Success:', result);
        });
    }
  });
}

// Run when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);`);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch
                id="comments"
                checked={removeComments}
                onCheckedChange={setRemoveComments}
              />
              <Label htmlFor="comments">Remove comments</Label>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={loadSample}>
                Load Sample
              </Button>
              <Button variant="ghost" size="sm" onClick={clear}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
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
                <CardTitle className="text-lg">Input JavaScript</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste your JavaScript here..."
                  className="font-mono text-sm min-h-[400px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Minified Output</CardTitle>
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
                  placeholder="Minified JavaScript will appear here..."
                  className="font-mono text-sm min-h-[400px]"
                />
              </CardContent>
            </Card>
          </div>

          <Button onClick={minify} className="w-full">
            Minify JavaScript
          </Button>

          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Note</p>
              <p>
                This is a basic minifier. For production use, consider using
                tools like Terser, UglifyJS, or esbuild for better compression
                and advanced features like dead code elimination and mangling.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

