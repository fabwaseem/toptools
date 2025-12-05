"use client";

import { useState, useMemo } from "react";
import { Replace, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export function FindReplace() {
  const [input, setInput] = useState("");
  const [find, setFind] = useState("");
  const [replace, setReplace] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [replaceAll, setReplaceAll] = useState(true);
  const [copied, setCopied] = useState(false);
  const [regexError, setRegexError] = useState<string | null>(null);

  const { output, matchCount } = useMemo(() => {
    if (!input || !find) return { output: input, matchCount: 0 };

    try {
      setRegexError(null);
      let pattern: RegExp;

      if (useRegex) {
        pattern = new RegExp(find, `${caseSensitive ? "" : "i"}${replaceAll ? "g" : ""}`);
      } else {
        const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        pattern = new RegExp(escaped, `${caseSensitive ? "" : "i"}${replaceAll ? "g" : ""}`);
      }

      const matches = input.match(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g"));
      const count = matches ? matches.length : 0;
      const result = input.replace(pattern, replace);

      return { output: result, matchCount: count };
    } catch (e) {
      setRegexError((e as Error).message);
      return { output: input, matchCount: 0 };
    }
  }, [input, find, replace, caseSensitive, useRegex, replaceAll]);

  const copyOutput = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
    setFind("");
    setReplace("");
  };

  const loadSample = () => {
    setInput("The quick brown fox jumps over the lazy dog. The fox is very quick.");
    setFind("fox");
    setReplace("cat");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Find/Replace Inputs */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="find">Find</Label>
                  <Input
                    id="find"
                    value={find}
                    onChange={(e) => setFind(e.target.value)}
                    placeholder="Text to find..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="replace">Replace with</Label>
                  <Input
                    id="replace"
                    value={replace}
                    onChange={(e) => setReplace(e.target.value)}
                    placeholder="Replacement text..."
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Options */}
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
                    id="regex"
                    checked={useRegex}
                    onCheckedChange={setUseRegex}
                  />
                  <Label htmlFor="regex" className="font-normal cursor-pointer">
                    Use regex
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="all"
                    checked={replaceAll}
                    onCheckedChange={setReplaceAll}
                  />
                  <Label htmlFor="all" className="font-normal cursor-pointer">
                    Replace all
                  </Label>
                </div>
              </div>

              {/* Match count and actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {find && (
                    <Badge variant={matchCount > 0 ? "default" : "secondary"}>
                      {matchCount} {matchCount === 1 ? "match" : "matches"} found
                    </Badge>
                  )}
                  {regexError && (
                    <Badge variant="destructive">Regex error</Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={loadSample}>
                    Sample
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </div>

              {regexError && (
                <p className="text-sm text-destructive">{regexError}</p>
              )}
            </CardContent>
          </Card>

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <Label className="mb-2 block">Input Text</Label>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter your text here..."
                  className="min-h-[350px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Result</Label>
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
                  className="min-h-[350px] bg-muted/50"
                  placeholder="Result will appear here..."
                />
              </CardContent>
            </Card>
          </div>

          {/* Regex Help */}
          {useRegex && (
            <Card>
              <CardContent className="p-6">
                <Label className="mb-3 block">Regex Quick Reference</Label>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-sm">
                  <div><code className="bg-muted px-1 rounded">.</code> - Any character</div>
                  <div><code className="bg-muted px-1 rounded">*</code> - Zero or more</div>
                  <div><code className="bg-muted px-1 rounded">+</code> - One or more</div>
                  <div><code className="bg-muted px-1 rounded">?</code> - Zero or one</div>
                  <div><code className="bg-muted px-1 rounded">^</code> - Start of line</div>
                  <div><code className="bg-muted px-1 rounded">$</code> - End of line</div>
                  <div><code className="bg-muted px-1 rounded">\d</code> - Any digit</div>
                  <div><code className="bg-muted px-1 rounded">\w</code> - Word character</div>
                  <div><code className="bg-muted px-1 rounded">\s</code> - Whitespace</div>
                  <div><code className="bg-muted px-1 rounded">[abc]</code> - Character class</div>
                  <div><code className="bg-muted px-1 rounded">(group)</code> - Capture group</div>
                  <div><code className="bg-muted px-1 rounded">$1</code> - Replace with group</div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

