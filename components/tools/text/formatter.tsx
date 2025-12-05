"use client";

import { useState } from "react";
import { AlignLeft, Copy, Check, Trash2, ArrowDown } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export function TextFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  // Options
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState(false);
  const [sortLines, setSortLines] = useState(false);
  const [capitalizeFirst, setCapitalizeFirst] = useState(false);
  const [addLineNumbers, setAddLineNumbers] = useState(false);

  const format = () => {
    if (!input.trim()) {
      toast.error("Enter text to format");
      return;
    }

    let result = input;

    // Trim lines
    if (trimLines) {
      result = result
        .split("\n")
        .map((line) => line.trim())
        .join("\n");
    }

    // Remove empty lines
    if (removeEmptyLines) {
      result = result
        .split("\n")
        .filter((line) => line.trim() !== "")
        .join("\n");
    }

    // Sort lines
    if (sortLines) {
      const lines = result.split("\n");
      lines.sort();
      result = lines.join("\n");
    }

    // Capitalize first letter
    if (capitalizeFirst) {
      result = result
        .split("\n")
        .map((line) => {
          if (line.trim().length === 0) return line;
          return line.charAt(0).toUpperCase() + line.slice(1);
        })
        .join("\n");
    }

    // Add line numbers
    if (addLineNumbers) {
      const lines = result.split("\n");
      const maxDigits = lines.length.toString().length;
      result = lines
        .map((line, index) => {
          const num = (index + 1).toString().padStart(maxDigits, " ");
          return `${num}. ${line}`;
        })
        .join("\n");
    }

    setOutput(result);
    toast.success("Text formatted");
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
    setOutput("");
  };

  const swap = () => {
    setInput(output);
    setOutput("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Switch
                    id="trim"
                    checked={trimLines}
                    onCheckedChange={setTrimLines}
                  />
                  <Label htmlFor="trim">Trim lines</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="empty"
                    checked={removeEmptyLines}
                    onCheckedChange={setRemoveEmptyLines}
                  />
                  <Label htmlFor="empty">Remove empty lines</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="sort"
                    checked={sortLines}
                    onCheckedChange={setSortLines}
                  />
                  <Label htmlFor="sort">Sort lines</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="capitalize"
                    checked={capitalizeFirst}
                    onCheckedChange={setCapitalizeFirst}
                  />
                  <Label htmlFor="capitalize">Capitalize first letter</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="numbers"
                    checked={addLineNumbers}
                    onCheckedChange={setAddLineNumbers}
                  />
                  <Label htmlFor="numbers">Add line numbers</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Input</CardTitle>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste text to format..."
                  className="font-mono text-sm min-h-[300px]"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {input.split("\n").length} lines
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Output</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={swap}
                      disabled={!output}
                    >
                      <ArrowDown className="h-4 w-4 rotate-90" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copy}
                      disabled={!output}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={output}
                  readOnly
                  placeholder="Formatted text will appear here..."
                  className="font-mono text-sm min-h-[300px]"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {output ? output.split("\n").length : 0} lines
                </p>
              </CardContent>
            </Card>
          </div>

          <Button onClick={format} className="w-full">
            <AlignLeft className="h-4 w-4 mr-2" />
            Format Text
          </Button>
        </div>
      </div>
    </div>
  );
}
