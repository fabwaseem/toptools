"use client";

import { useState, useMemo } from "react";
import { Copy as CopyIcon, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export function RemoveDuplicates() {
  const [input, setInput] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [copied, setCopied] = useState(false);

  const { result, stats } = useMemo(() => {
    if (!input.trim()) {
      return { result: "", stats: { original: 0, unique: 0, removed: 0 } };
    }

    let lines = input.split("\n");
    const originalCount = lines.length;

    // Trim whitespace if enabled
    if (trimWhitespace) {
      lines = lines.map((line) => line.trim());
    }

    // Remove empty lines if enabled
    if (removeEmpty) {
      lines = lines.filter((line) => line !== "");
    }

    // Remove duplicates
    const seen = new Set<string>();
    const uniqueLines: string[] = [];

    for (const line of lines) {
      const key = caseSensitive ? line : line.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        uniqueLines.push(line);
      }
    }

    return {
      result: uniqueLines.join("\n"),
      stats: {
        original: originalCount,
        unique: uniqueLines.length,
        removed: originalCount - uniqueLines.length,
      },
    };
  }, [input, caseSensitive, trimWhitespace, removeEmpty]);

  const copyResult = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    id="case"
                    checked={caseSensitive}
                    onCheckedChange={setCaseSensitive}
                  />
                  <Label htmlFor="case" className="font-normal cursor-pointer">
                    Case sensitive
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="trim"
                    checked={trimWhitespace}
                    onCheckedChange={setTrimWhitespace}
                  />
                  <Label htmlFor="trim" className="font-normal cursor-pointer">
                    Trim whitespace
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="empty"
                    checked={removeEmpty}
                    onCheckedChange={setRemoveEmpty}
                  />
                  <Label htmlFor="empty" className="font-normal cursor-pointer">
                    Remove empty lines
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          {input && (
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{stats.original}</p>
                  <p className="text-sm text-muted-foreground">
                    Original Lines
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-emerald-500">
                    {stats.unique}
                  </p>
                  <p className="text-sm text-muted-foreground">Unique Lines</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-red-500">
                    {stats.removed}
                  </p>
                  <p className="text-sm text-muted-foreground">Removed</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Input Text</Label>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter text with duplicate lines...
apple
banana
apple
cherry
banana
date"
                  className="min-h-[350px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Output (Duplicates Removed)</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copyResult}
                    disabled={!result}
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 mr-1 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <CopyIcon className="h-4 w-4 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  value={result}
                  readOnly
                  className="min-h-[350px] font-mono text-sm bg-muted/50"
                  placeholder="Unique lines will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
