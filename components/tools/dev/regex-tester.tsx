"use client";

import { useState, useMemo } from "react";
import { Regex, Copy, Check, Info, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Match {
  value: string;
  index: number;
  groups?: Record<string, string>;
}

const commonPatterns = [
  { name: "Email", pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}" },
  { name: "URL", pattern: "https?:\\/\\/[\\w\\-._~:/?#[\\]@!$&'()*+,;=]+" },
  { name: "Phone (US)", pattern: "\\(?\\d{3}\\)?[-\\s.]?\\d{3}[-\\s.]?\\d{4}" },
  { name: "IPv4", pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b" },
  { name: "Date (YYYY-MM-DD)", pattern: "\\d{4}-\\d{2}-\\d{2}" },
  { name: "Time (HH:MM)", pattern: "\\d{2}:\\d{2}" },
  { name: "Hex Color", pattern: "#?[a-fA-F0-9]{6}" },
  { name: "Credit Card", pattern: "\\d{4}[- ]?\\d{4}[- ]?\\d{4}[- ]?\\d{4}" },
];

export function RegexTester() {
  const [pattern, setPattern] = useState("");
  const [testString, setTestString] = useState("");
  const [flagG, setFlagG] = useState(true);
  const [flagI, setFlagI] = useState(false);
  const [flagM, setFlagM] = useState(false);
  const [flagS, setFlagS] = useState(false);
  const [copied, setCopied] = useState(false);

  const flags = useMemo(() => {
    let f = "";
    if (flagG) f += "g";
    if (flagI) f += "i";
    if (flagM) f += "m";
    if (flagS) f += "s";
    return f;
  }, [flagG, flagI, flagM, flagS]);

  const { matches, error, highlightedText } = useMemo(() => {
    if (!pattern || !testString) {
      return { matches: [], error: null, highlightedText: testString };
    }

    try {
      const regex = new RegExp(pattern, flags);
      const foundMatches: Match[] = [];
      let match;

      if (flagG) {
        while ((match = regex.exec(testString)) !== null) {
          foundMatches.push({
            value: match[0],
            index: match.index,
            groups: match.groups,
          });
          if (match[0].length === 0) {
            regex.lastIndex++;
          }
        }
      } else {
        match = regex.exec(testString);
        if (match) {
          foundMatches.push({
            value: match[0],
            index: match.index,
            groups: match.groups,
          });
        }
      }

      // Create highlighted text
      let highlighted = testString;
      let offset = 0;
      const sortedMatches = [...foundMatches].sort((a, b) => a.index - b.index);

      sortedMatches.forEach((m, idx) => {
        const start = m.index + offset;
        const end = start + m.value.length;
        const before = highlighted.slice(0, start);
        const matchText = highlighted.slice(start, end);
        const after = highlighted.slice(end);
        const replacement = `<mark class="bg-yellow-300 dark:bg-yellow-500/40 rounded px-0.5">${matchText}</mark>`;
        highlighted = before + replacement + after;
        offset += replacement.length - m.value.length;
      });

      return { matches: foundMatches, error: null, highlightedText: highlighted };
    } catch (e: any) {
      return { matches: [], error: e.message, highlightedText: testString };
    }
  }, [pattern, testString, flags, flagG]);

  const copyRegex = async () => {
    await navigator.clipboard.writeText(`/${pattern}/${flags}`);
    setCopied(true);
    toast.success("Regex copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const loadPattern = (p: string) => {
    setPattern(p);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Pattern Input */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 space-y-2">
                    <Label>Regular Expression</Label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">/</span>
                        <Input
                          value={pattern}
                          onChange={(e) => setPattern(e.target.value)}
                          className="font-mono pl-6 pr-6"
                          placeholder="Enter regex pattern..."
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">/{flags}</span>
                      </div>
                      <Button
                        variant="outline"
                        onClick={copyRegex}
                        disabled={!pattern}
                      >
                        {copied ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Flags */}
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <Switch id="flag-g" checked={flagG} onCheckedChange={setFlagG} />
                    <Label htmlFor="flag-g" className="font-mono cursor-pointer">g</Label>
                    <span className="text-xs text-muted-foreground">global</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="flag-i" checked={flagI} onCheckedChange={setFlagI} />
                    <Label htmlFor="flag-i" className="font-mono cursor-pointer">i</Label>
                    <span className="text-xs text-muted-foreground">case-insensitive</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="flag-m" checked={flagM} onCheckedChange={setFlagM} />
                    <Label htmlFor="flag-m" className="font-mono cursor-pointer">m</Label>
                    <span className="text-xs text-muted-foreground">multiline</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="flag-s" checked={flagS} onCheckedChange={setFlagS} />
                    <Label htmlFor="flag-s" className="font-mono cursor-pointer">s</Label>
                    <span className="text-xs text-muted-foreground">dotAll</span>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Test String */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Test String</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={testString}
                  onChange={(e) => setTestString(e.target.value)}
                  placeholder="Enter text to test against..."
                  className="min-h-[250px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            {/* Matches & Highlighted */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Matches
                    {matches.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {matches.length}
                      </Badge>
                    )}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Highlighted Text */}
                <div
                  className="p-3 rounded-lg bg-muted/50 min-h-[120px] font-mono text-sm whitespace-pre-wrap break-all"
                  dangerouslySetInnerHTML={{
                    __html: highlightedText || '<span class="text-muted-foreground">Results will appear here...</span>',
                  }}
                />

                {/* Match List */}
                {matches.length > 0 && (
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {matches.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-2 rounded bg-muted/30 text-sm"
                      >
                        <Badge variant="outline" className="shrink-0">
                          {idx + 1}
                        </Badge>
                        <code className="flex-1 font-mono truncate">
                          "{m.value}"
                        </code>
                        <span className="text-xs text-muted-foreground">
                          index: {m.index}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {pattern && testString && matches.length === 0 && !error && (
                  <div className="text-center text-muted-foreground py-4">
                    No matches found
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Common Patterns */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Common Patterns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {commonPatterns.map((p) => (
                  <Button
                    key={p.name}
                    variant="outline"
                    size="sm"
                    onClick={() => loadPattern(p.pattern)}
                    className="text-xs"
                  >
                    {p.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

