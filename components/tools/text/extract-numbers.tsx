"use client";

import { useState, useMemo } from "react";
import { Hash, Copy, Check, Trash2, Download } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export function ExtractNumbers() {
  const [input, setInput] = useState("");
  const [includeDecimals, setIncludeDecimals] = useState(true);
  const [includeNegative, setIncludeNegative] = useState(true);
  const [removeDuplicates, setRemoveDuplicates] = useState(false);
  const [sortNumbers, setSortNumbers] = useState(false);
  const [copied, setCopied] = useState(false);

  const { numbers, stats } = useMemo(() => {
    if (!input.trim()) return { numbers: [], stats: null };

    // Build regex based on options
    let pattern: RegExp;
    if (includeDecimals && includeNegative) {
      pattern = /-?\d+\.?\d*/g;
    } else if (includeDecimals) {
      pattern = /\d+\.?\d*/g;
    } else if (includeNegative) {
      pattern = /-?\d+/g;
    } else {
      pattern = /\d+/g;
    }

    let found = Array.from(input.match(pattern) || []).map(Number);

    if (removeDuplicates) {
      found = [...new Set(found)];
    }

    if (sortNumbers) {
      found.sort((a, b) => a - b);
    }

    // Calculate stats
    const sum = found.reduce((acc, n) => acc + n, 0);
    const avg = found.length > 0 ? sum / found.length : 0;
    const min = found.length > 0 ? Math.min(...found) : 0;
    const max = found.length > 0 ? Math.max(...found) : 0;

    return {
      numbers: found,
      stats: {
        count: found.length,
        sum: sum.toFixed(2),
        avg: avg.toFixed(2),
        min: min.toFixed(2),
        max: max.toFixed(2),
      },
    };
  }, [input, includeDecimals, includeNegative, removeDuplicates, sortNumbers]);

  const copyNumbers = async (format: "list" | "comma" | "json") => {
    let text = "";
    switch (format) {
      case "list":
        text = numbers.join("\n");
        break;
      case "comma":
        text = numbers.join(", ");
        break;
      case "json":
        text = JSON.stringify(numbers);
        break;
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Numbers copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadNumbers = () => {
    const blob = new Blob([numbers.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "numbers.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded");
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
                    id="decimals"
                    checked={includeDecimals}
                    onCheckedChange={setIncludeDecimals}
                  />
                  <Label
                    htmlFor="decimals"
                    className="font-normal cursor-pointer"
                  >
                    Include decimals
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="negative"
                    checked={includeNegative}
                    onCheckedChange={setIncludeNegative}
                  />
                  <Label
                    htmlFor="negative"
                    className="font-normal cursor-pointer"
                  >
                    Include negative
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="duplicates"
                    checked={removeDuplicates}
                    onCheckedChange={setRemoveDuplicates}
                  />
                  <Label
                    htmlFor="duplicates"
                    className="font-normal cursor-pointer"
                  >
                    Remove duplicates
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="sort"
                    checked={sortNumbers}
                    onCheckedChange={setSortNumbers}
                  />
                  <Label htmlFor="sort" className="font-normal cursor-pointer">
                    Sort ascending
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Input */}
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
                  placeholder="Paste text containing numbers...

Example:
The price is $19.99 with -10% discount.
Order #12345 contains 5 items weighing 2.5kg each."
                  className="min-h-[300px]"
                />
              </CardContent>
            </Card>

            {/* Output */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>
                    Extracted Numbers
                    {numbers.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {numbers.length}
                      </Badge>
                    )}
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={downloadNumbers}
                    disabled={numbers.length === 0}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea
                  value={numbers.join("\n")}
                  readOnly
                  className="min-h-[200px] font-mono text-sm bg-muted/50"
                  placeholder="Extracted numbers will appear here..."
                />

                {/* Copy Options */}
                {numbers.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyNumbers("list")}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy (Line by line)
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyNumbers("comma")}
                    >
                      Copy (Comma separated)
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyNumbers("json")}
                    >
                      Copy (JSON array)
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Stats */}
          {stats && stats.count > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-5">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{stats.count}</div>
                    <div className="text-sm text-muted-foreground">Count</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{stats.sum}</div>
                    <div className="text-sm text-muted-foreground">Sum</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{stats.avg}</div>
                    <div className="text-sm text-muted-foreground">Average</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{stats.min}</div>
                    <div className="text-sm text-muted-foreground">Min</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">{stats.max}</div>
                    <div className="text-sm text-muted-foreground">Max</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
