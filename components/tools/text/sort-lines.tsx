"use client";

import { useState } from "react";
import { ListOrdered, Copy, Check, Trash2, ArrowUpDown } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";

type SortOrder = "asc" | "desc";
type SortType = "alphabetical" | "numerical" | "length" | "random";

export function SortLines() {
  const [input, setInput] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [sortType, setSortType] = useState<SortType>("alphabetical");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [removeDuplicates, setRemoveDuplicates] = useState(false);
  const [copied, setCopied] = useState(false);

  const sortLines = () => {
    if (!input.trim()) return "";

    let lines = input.split("\n");

    // Remove empty lines
    if (removeEmpty) {
      lines = lines.filter((line) => line.trim() !== "");
    }

    // Remove duplicates
    if (removeDuplicates) {
      lines = [...new Set(lines)];
    }

    // Sort based on type
    switch (sortType) {
      case "alphabetical":
        lines.sort((a, b) => {
          const compareA = caseSensitive ? a : a.toLowerCase();
          const compareB = caseSensitive ? b : b.toLowerCase();
          return compareA.localeCompare(compareB);
        });
        break;
      case "numerical":
        lines.sort((a, b) => {
          const numA = parseFloat(a) || 0;
          const numB = parseFloat(b) || 0;
          return numA - numB;
        });
        break;
      case "length":
        lines.sort((a, b) => a.length - b.length);
        break;
      case "random":
        for (let i = lines.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [lines[i], lines[j]] = [lines[j], lines[i]];
        }
        break;
    }

    // Reverse if descending (except for random)
    if (sortOrder === "desc" && sortType !== "random") {
      lines.reverse();
    }

    return lines.join("\n");
  };

  const result = sortLines();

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

  const lineCount = input.trim()
    ? input.split("\n").filter((l) => l.trim()).length
    : 0;
  const resultCount = result.trim() ? result.split("\n").length : 0;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-6 sm:grid-cols-2">
                {/* Sort Type */}
                <div className="space-y-3">
                  <Label>Sort Type</Label>
                  <RadioGroup
                    value={sortType}
                    onValueChange={(v) => setSortType(v as SortType)}
                    className="grid grid-cols-2 gap-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="alphabetical" id="alphabetical" />
                      <Label
                        htmlFor="alphabetical"
                        className="font-normal cursor-pointer"
                      >
                        Alphabetical
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="numerical" id="numerical" />
                      <Label
                        htmlFor="numerical"
                        className="font-normal cursor-pointer"
                      >
                        Numerical
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="length" id="length" />
                      <Label
                        htmlFor="length"
                        className="font-normal cursor-pointer"
                      >
                        By Length
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="random" id="random" />
                      <Label
                        htmlFor="random"
                        className="font-normal cursor-pointer"
                      >
                        Random
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Sort Order */}
                <div className="space-y-3">
                  <Label>Sort Order</Label>
                  <RadioGroup
                    value={sortOrder}
                    onValueChange={(v) => setSortOrder(v as SortOrder)}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="asc" id="asc" />
                      <Label
                        htmlFor="asc"
                        className="font-normal cursor-pointer"
                      >
                        Ascending (A-Z, 0-9)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="desc" id="desc" />
                      <Label
                        htmlFor="desc"
                        className="font-normal cursor-pointer"
                      >
                        Descending (Z-A, 9-0)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              {/* Additional Options */}
              <div className="flex flex-wrap gap-6 mt-6 pt-6 border-t">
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
                    id="empty"
                    checked={removeEmpty}
                    onCheckedChange={setRemoveEmpty}
                  />
                  <Label htmlFor="empty" className="font-normal cursor-pointer">
                    Remove empty lines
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
              </div>
            </CardContent>
          </Card>

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Input ({lineCount} lines)</Label>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter lines to sort...
Line 1
Line 2
Line 3"
                  className="min-h-[350px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Sorted Output ({resultCount} lines)</Label>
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
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  value={result}
                  readOnly
                  className="min-h-[350px] font-mono text-sm bg-muted/50"
                  placeholder="Sorted output will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
