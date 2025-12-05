"use client";

import { useState, useCallback } from "react";
import { Copy, Check, Braces, Minimize2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
type CodeType = "javascript" | "css" | "html";

export function CodeMinifier() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [codeType, setCodeType] = useState<CodeType>("javascript");
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({ original: 0, minified: 0, saved: 0 });

  const minifyJavaScript = useCallback((code: string): string => {
    let result = code;

    // Remove single-line comments
    result = result.replace(/\/\/.*$/gm, "");

    // Remove multi-line comments
    result = result.replace(/\/\*[\s\S]*?\*\//g, "");

    // Remove leading/trailing whitespace from lines
    result = result
      .split("\n")
      .map((line) => line.trim())
      .join("");

    // Remove unnecessary whitespace around operators
    result = result.replace(/\s*([{}();,:<>=+\-*/%&|!?])\s*/g, "$1");

    // Remove multiple consecutive spaces
    result = result.replace(/\s+/g, " ");

    // Clean up some edge cases
    result = result.replace(/;\}/g, "}");

    return result.trim();
  }, []);

  const minifyCSS = useCallback((code: string): string => {
    let result = code;

    // Remove comments
    result = result.replace(/\/\*[\s\S]*?\*\//g, "");

    // Remove whitespace
    result = result.replace(/\s+/g, " ");

    // Remove whitespace around special characters
    result = result.replace(/\s*([{}:;,>+~])\s*/g, "$1");

    // Remove trailing semicolons before closing braces
    result = result.replace(/;}/g, "}");

    // Remove leading/trailing whitespace
    result = result.trim();

    return result;
  }, []);

  const minifyHTML = useCallback((code: string): string => {
    let result = code;

    // Remove HTML comments
    result = result.replace(/<!--[\s\S]*?-->/g, "");

    // Remove whitespace between tags
    result = result.replace(/>\s+</g, "><");

    // Remove multiple spaces
    result = result.replace(/\s+/g, " ");

    // Remove whitespace at start and end
    result = result.trim();

    return result;
  }, []);

  const minify = useCallback(() => {
    if (!input.trim()) {
      setOutput("");
      setStats({ original: 0, minified: 0, saved: 0 });
      return;
    }

    let minified = "";

    switch (codeType) {
      case "javascript":
        minified = minifyJavaScript(input);
        break;
      case "css":
        minified = minifyCSS(input);
        break;
      case "html":
        minified = minifyHTML(input);
        break;
    }

    setOutput(minified);

    const originalSize = new Blob([input]).size;
    const minifiedSize = new Blob([minified]).size;
    const savedPercent =
      originalSize > 0
        ? Math.round(((originalSize - minifiedSize) / originalSize) * 100)
        : 0;

    setStats({
      original: originalSize,
      minified: minifiedSize,
      saved: savedPercent,
    });

    toast.success(`Code minified! Saved ${savedPercent}%`);
  }, [input, codeType, minifyJavaScript, minifyCSS, minifyHTML]);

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

  const loadSample = () => {
    const samples: Record<CodeType, string> = {
      javascript: `// This is a sample JavaScript code
function calculateSum(numbers) {
  // Initialize sum
  let sum = 0;

  // Loop through numbers
  for (let i = 0; i < numbers.length; i++) {
    sum += numbers[i];
  }

  return sum;
}

const result = calculateSum([1, 2, 3, 4, 5]);
console.log("Sum:", result);`,
      css: `/* Main styles */
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  margin: 0 auto;
  max-width: 1200px;
}

/* Button styles */
.button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.button:hover {
  background-color: #0056b3;
}`,
      html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sample Page</title>
</head>
<body>
    <header>
        <h1>Welcome to TopTools</h1>
        <nav>
            <ul>
                <li><a href="/">Home</a></li>
                <li><a href="/tools">Tools</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <p>This is a sample HTML page.</p>
    </main>
</body>
</html>`,
    };

    setInput(samples[codeType]);
    setOutput("");
    setStats({ original: 0, minified: 0, saved: 0 });
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Tabs
            value={codeType}
            onValueChange={(v) => {
              setCodeType(v as CodeType);
              setInput("");
              setOutput("");
              setStats({ original: 0, minified: 0, saved: 0 });
            }}
            className="space-y-6"
          >
            <div className="flex flex-wrap justify-center gap-4">
              <TabsList>
                <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                <TabsTrigger value="css">CSS</TabsTrigger>
                <TabsTrigger value="html">HTML</TabsTrigger>
              </TabsList>
              <Button onClick={minify}>
                <Minimize2 className="mr-2 h-4 w-4" />
                Minify
              </Button>
              <Button variant="outline" onClick={loadSample}>
                Load Sample
              </Button>
            </div>

            {stats.original > 0 && (
              <div className="flex justify-center gap-6">
                <div className="text-center">
                  <p className="text-2xl font-bold">
                    {formatBytes(stats.original)}
                  </p>
                  <p className="text-xs text-muted-foreground">Original</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">
                    {formatBytes(stats.minified)}
                  </p>
                  <p className="text-xs text-muted-foreground">Minified</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-emerald-500">
                    {stats.saved}%
                  </p>
                  <p className="text-xs text-muted-foreground">Saved</p>
                </div>
              </div>
            )}

            {["javascript", "css", "html"].map((type) => (
              <TabsContent key={type} value={type} className="mt-0">
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Input</CardTitle>
                      <CardDescription>
                        Paste your {type.toUpperCase()} code here
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Textarea
                        placeholder={`Paste ${type.toUpperCase()} code...`}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="min-h-[400px] resize-none font-mono text-sm"
                      />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">Output</CardTitle>
                          <CardDescription>Minified code</CardDescription>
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
                          Copy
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
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </>
  );
}
