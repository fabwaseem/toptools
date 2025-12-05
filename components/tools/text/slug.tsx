"use client";

import { useState, useMemo } from "react";
import { Link, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Separator = "-" | "_" | ".";

export function SlugGenerator() {
  const [input, setInput] = useState("");
  const [separator, setSeparator] = useState<Separator>("-");
  const [lowercase, setLowercase] = useState(true);
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const [maxLength, setMaxLength] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const STOP_WORDS = [
    "a",
    "an",
    "the",
    "and",
    "or",
    "but",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "by",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "could",
    "should",
    "may",
    "might",
    "must",
    "shall",
  ];

  const slug = useMemo(() => {
    if (!input.trim()) return "";

    let result = input
      // Remove accents/diacritics
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      // Replace special characters with separator
      .replace(/[^\w\s-]/g, "")
      // Replace whitespace with separator
      .replace(/[\s_]+/g, separator)
      // Remove consecutive separators
      .replace(new RegExp(`${separator}+`, "g"), separator)
      // Remove leading/trailing separators
      .replace(new RegExp(`^${separator}|${separator}$`, "g"), "");

    // Remove stop words if enabled
    if (removeStopWords) {
      const parts = result.split(separator);
      result = parts
        .filter((word) => !STOP_WORDS.includes(word.toLowerCase()))
        .join(separator);
    }

    // Apply lowercase if enabled
    if (lowercase) {
      result = result.toLowerCase();
    }

    // Apply max length
    if (maxLength && result.length > maxLength) {
      result = result.slice(0, maxLength);
      // Remove trailing separator
      result = result.replace(new RegExp(`${separator}$`), "");
    }

    return result;
  }, [input, separator, lowercase, removeStopWords, maxLength]);

  const copyToClipboard = async () => {
    if (!slug) return;
    await navigator.clipboard.writeText(slug);
    setCopied(true);
    toast.success("Slug copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Input Text</Label>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter your title or text..."
                  className="text-lg"
                />
              </div>
            </CardContent>
          </Card>

          {/* Options */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Separator</Label>
                  <Select
                    value={separator}
                    onValueChange={(v) => setSeparator(v as Separator)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-">Hyphen (-)</SelectItem>
                      <SelectItem value="_">Underscore (_)</SelectItem>
                      <SelectItem value=".">Dot (.)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Max Length</Label>
                  <Input
                    type="number"
                    value={maxLength || ""}
                    onChange={(e) =>
                      setMaxLength(
                        e.target.value ? parseInt(e.target.value) : null
                      )
                    }
                    placeholder="No limit"
                    min={1}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    id="lowercase"
                    checked={lowercase}
                    onCheckedChange={setLowercase}
                  />
                  <Label
                    htmlFor="lowercase"
                    className="font-normal cursor-pointer"
                  >
                    Lowercase
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="stopwords"
                    checked={removeStopWords}
                    onCheckedChange={setRemoveStopWords}
                  />
                  <Label
                    htmlFor="stopwords"
                    className="font-normal cursor-pointer"
                  >
                    Remove stop words
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Generated Slug</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copyToClipboard}
                    disabled={!slug}
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 mr-1 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 font-mono text-lg break-all min-h-[60px] flex items-center">
                  {slug || (
                    <span className="text-muted-foreground">
                      Your slug will appear here...
                    </span>
                  )}
                </div>
                {slug && (
                  <p className="text-sm text-muted-foreground">
                    {slug.length} characters
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          {slug && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">URL Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-3 rounded-lg bg-muted/50 font-mono text-sm break-all">
                  <span className="text-muted-foreground">
                    https://example.com/blog/
                  </span>
                  <span className="text-emerald-500 font-medium">{slug}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Examples */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {[
                  {
                    input: "Hello World! This is a Test",
                    output: "hello-world-this-is-a-test",
                  },
                  {
                    input: "10 Ways to Improve Your SEO",
                    output: "10-ways-to-improve-your-seo",
                  },
                  {
                    input: "What's New in React 18?",
                    output: "whats-new-in-react-18",
                  },
                ].map((example, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted transition-colors"
                    onClick={() => setInput(example.input)}
                  >
                    <p className="text-muted-foreground">{example.input}</p>
                    <p className="font-mono text-emerald-500">
                      → {example.output}
                    </p>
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
