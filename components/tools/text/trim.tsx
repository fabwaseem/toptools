"use client";

import { useState, useMemo } from "react";
import { Scissors, Copy, Check, Trash2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export function TextTrim() {
  const [input, setInput] = useState("");
  const [trimLeadingSpaces, setTrimLeadingSpaces] = useState(true);
  const [trimTrailingSpaces, setTrimTrailingSpaces] = useState(true);
  const [removeBlankLines, setRemoveBlankLines] = useState(true);
  const [reduceMultipleSpaces, setReduceMultipleSpaces] = useState(true);
  const [removeAllLineBreaks, setRemoveAllLineBreaks] = useState(false);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input) return "";

    let result = input;

    // Process line by line
    let lines = result.split("\n");

    if (trimLeadingSpaces) {
      lines = lines.map((line) => line.trimStart());
    }

    if (trimTrailingSpaces) {
      lines = lines.map((line) => line.trimEnd());
    }

    if (removeBlankLines) {
      lines = lines.filter((line) => line.trim() !== "");
    }

    result = lines.join("\n");

    if (reduceMultipleSpaces) {
      result = result.replace(/ {2,}/g, " ");
    }

    if (removeAllLineBreaks) {
      result = result.replace(/\n+/g, " ").trim();
    }

    return result;
  }, [input, trimLeadingSpaces, trimTrailingSpaces, removeBlankLines, reduceMultipleSpaces, removeAllLineBreaks]);

  const stats = useMemo(() => {
    const inputChars = input.length;
    const outputChars = output.length;
    const removed = inputChars - outputChars;
    const percentage = inputChars > 0 ? ((removed / inputChars) * 100).toFixed(1) : "0";
    return { inputChars, outputChars, removed, percentage };
  }, [input, output]);

  const copyOutput = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Switch
                    id="leading"
                    checked={trimLeadingSpaces}
                    onCheckedChange={setTrimLeadingSpaces}
                  />
                  <Label htmlFor="leading" className="font-normal cursor-pointer">
                    Trim leading spaces
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="trailing"
                    checked={trimTrailingSpaces}
                    onCheckedChange={setTrimTrailingSpaces}
                  />
                  <Label htmlFor="trailing" className="font-normal cursor-pointer">
                    Trim trailing spaces
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="blank"
                    checked={removeBlankLines}
                    onCheckedChange={setRemoveBlankLines}
                  />
                  <Label htmlFor="blank" className="font-normal cursor-pointer">
                    Remove blank lines
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="multiple"
                    checked={reduceMultipleSpaces}
                    onCheckedChange={setReduceMultipleSpaces}
                  />
                  <Label htmlFor="multiple" className="font-normal cursor-pointer">
                    Reduce multiple spaces
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="linebreaks"
                    checked={removeAllLineBreaks}
                    onCheckedChange={setRemoveAllLineBreaks}
                  />
                  <Label htmlFor="linebreaks" className="font-normal cursor-pointer">
                    Remove all line breaks
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          {input && (
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-6 justify-center text-sm">
                  <div>
                    <span className="text-muted-foreground">Input:</span>{" "}
                    <span className="font-medium">{stats.inputChars} chars</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground self-center" />
                  <div>
                    <span className="text-muted-foreground">Output:</span>{" "}
                    <span className="font-medium">{stats.outputChars} chars</span>
                  </div>
                  <div className="text-green-600">
                    Removed {stats.removed} chars ({stats.percentage}%)
                  </div>
                </div>
              </CardContent>
            </Card>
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
                  placeholder="Paste text with extra whitespace here..."
                  className="min-h-[350px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Trimmed Output</Label>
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
                  className="min-h-[350px] font-mono text-sm bg-muted/50"
                  placeholder="Trimmed text will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

