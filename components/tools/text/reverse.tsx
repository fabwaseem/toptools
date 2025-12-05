"use client";

import { useState } from "react";
import { Shuffle, Copy, Check, Trash2, ArrowRightLeft } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type ReverseMode = "characters" | "words" | "lines";

export function TextReverse() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<ReverseMode>("characters");
  const [copied, setCopied] = useState(false);

  const reverseText = () => {
    if (!input.trim()) return "";

    switch (mode) {
      case "characters":
        return input.split("").reverse().join("");
      case "words":
        return input.split(/(\s+)/).reverse().join("");
      case "lines":
        return input.split("\n").reverse().join("\n");
      default:
        return input;
    }
  };

  const result = reverseText();

  const copyResult = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const swapTexts = () => {
    setInput(result);
  };

  const clear = () => {
    setInput("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Mode Selection */}
          <Card>
            <CardContent className="p-6">
              <Label className="mb-4 block">Reverse Mode</Label>
              <RadioGroup
                value={mode}
                onValueChange={(v) => setMode(v as ReverseMode)}
                className="flex flex-wrap gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="characters" id="characters" />
                  <Label
                    htmlFor="characters"
                    className="font-normal cursor-pointer"
                  >
                    Characters
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="words" id="words" />
                  <Label htmlFor="words" className="font-normal cursor-pointer">
                    Words
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="lines" id="lines" />
                  <Label htmlFor="lines" className="font-normal cursor-pointer">
                    Lines
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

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
                  placeholder="Enter text to reverse..."
                  className="min-h-[300px] font-mono"
                />
                <div className="mt-2 text-xs text-muted-foreground">
                  {input.length} characters •{" "}
                  {input.split(/\s+/).filter(Boolean).length} words
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Reversed Text</Label>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={swapTexts}>
                      <ArrowRightLeft className="h-4 w-4 mr-1" />
                      Swap
                    </Button>
                    <Button variant="ghost" size="sm" onClick={copyResult}>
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
                </div>
                <Textarea
                  value={result}
                  readOnly
                  className="min-h-[300px] font-mono bg-muted/50"
                  placeholder="Reversed text will appear here..."
                />
                <div className="mt-2 text-xs text-muted-foreground">
                  {result.length} characters
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Examples */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Examples</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium mb-1">Characters</p>
                  <p className="text-xs text-muted-foreground">
                    "Hello World" → "dlroW olleH"
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium mb-1">Words</p>
                  <p className="text-xs text-muted-foreground">
                    "Hello World" → "World Hello"
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium mb-1">Lines</p>
                  <p className="text-xs text-muted-foreground">
                    "Line 1\nLine 2" → "Line 2\nLine 1"
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
