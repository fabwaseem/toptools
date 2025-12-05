"use client";

import { useState, useMemo } from "react";
import { EyeOff, Copy, Check, Trash2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const INVISIBLE_CHARS = {
  "zero-width-space": { char: "\u200B", name: "Zero Width Space", description: "Invisible space character" },
  "zero-width-non-joiner": { char: "\u200C", name: "Zero Width Non-Joiner", description: "Prevents character joining" },
  "zero-width-joiner": { char: "\u200D", name: "Zero Width Joiner", description: "Forces character joining" },
  "left-to-right-mark": { char: "\u200E", name: "Left-to-Right Mark", description: "Directional mark" },
  "right-to-left-mark": { char: "\u200F", name: "Right-to-Left Mark", description: "Directional mark" },
  "word-joiner": { char: "\u2060", name: "Word Joiner", description: "Invisible word joiner" },
  "invisible-separator": { char: "\u2063", name: "Invisible Separator", description: "Invisible separator" },
  "invisible-plus": { char: "\u2064", name: "Invisible Plus", description: "Invisible plus sign" },
};

export function InvisibleTextGenerator() {
  const [input, setInput] = useState("");
  const [selectedChar, setSelectedChar] = useState<keyof typeof INVISIBLE_CHARS>("zero-width-space");
  const [count, setCount] = useState("1");
  const [copied, setCopied] = useState(false);

  const invisibleText = useMemo(() => {
    const num = parseInt(count) || 1;
    const char = INVISIBLE_CHARS[selectedChar].char;
    return char.repeat(Math.max(1, Math.min(1000, num)));
  }, [selectedChar, count]);

  const copyResult = async () => {
    if (!invisibleText) return;
    try {
      await navigator.clipboard.writeText(invisibleText);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const copyWithText = async () => {
    if (!input.trim()) {
      toast.error("Please enter text");
      return;
    }
    const text = input + invisibleText;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Text with invisible characters copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setInput("");
    setCount("1");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <EyeOff className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Invisible Text Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate invisible characters for bios and usernames
            </p>
          </div>

          {/* Character Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Invisible Character Type</CardTitle>
              <CardDescription>Select the type of invisible character</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(INVISIBLE_CHARS).map(([key, info]) => (
                  <div
                    key={key}
                    onClick={() => setSelectedChar(key as keyof typeof INVISIBLE_CHARS)}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedChar === key
                        ? "border-primary bg-primary/10"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{info.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {info.description}
                        </p>
                      </div>
                      {selectedChar === key && (
                        <Badge variant="outline">Selected</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-4">
                <Label htmlFor="count">Count:</Label>
                <Input
                  id="count"
                  type="number"
                  min="1"
                  max="1000"
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  className="w-32"
                />
                <p className="text-sm text-muted-foreground">
                  (1-1000 characters)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Generator */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Generated Invisible Text</CardTitle>
                <Button variant="ghost" size="icon" onClick={clear}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <CardDescription>
                {INVISIBLE_CHARS[selectedChar].name} × {count}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted border-2 border-dashed">
                <div className="flex items-center justify-between mb-2">
                  <Label>Invisible Characters</Label>
                  <Button variant="outline" size="sm" onClick={copyResult}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-1" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy
                  </Button>
                </div>
                <div className="p-2 bg-background rounded font-mono text-sm break-all min-h-[50px]">
                  {invisibleText || "(empty)"}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Length: {invisibleText.length} characters (invisible)
                </p>
              </div>

              <div className="space-y-2">
                <Label>Add to Text (Optional)</Label>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter text to add invisible characters to..."
                  className="min-h-[100px]"
                />
                {input && (
                  <Button onClick={copyWithText} className="w-full">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Text with Invisible Characters
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Info */}
          <Card>
            <CardHeader>
              <CardTitle>How to Use</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                • Select an invisible character type and count
              </p>
              <p>
                • Click "Copy" to copy the invisible characters
              </p>
              <p>
                • Optionally add text and copy both together
              </p>
              <p>
                • Use in social media bios, usernames, or anywhere you need invisible spacing
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
