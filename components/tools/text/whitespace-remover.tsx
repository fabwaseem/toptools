"use client";

import { useState } from "react";
import { Space, Copy, Check, ArrowDown, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export function WhitespaceRemover() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  // Options
  const [removeLeading, setRemoveLeading] = useState(true);
  const [removeTrailing, setRemoveTrailing] = useState(true);
  const [removeBlankLines, setRemoveBlankLines] = useState(true);
  const [reduceMultipleSpaces, setReduceMultipleSpaces] = useState(true);
  const [removeTabs, setRemoveTabs] = useState(false);
  const [removeAllSpaces, setRemoveAllSpaces] = useState(false);

  const process = () => {
    if (!input.trim()) {
      toast.error("Enter text to process");
      return;
    }

    let result = input;

    if (removeAllSpaces) {
      result = result.replace(/\s+/g, "");
    } else {
      if (removeTabs) {
        result = result.replace(/\t/g, " ");
      }

      if (reduceMultipleSpaces) {
        result = result.replace(/ +/g, " ");
      }

      if (removeBlankLines) {
        result = result
          .split("\n")
          .filter((line) => line.trim() !== "")
          .join("\n");
      }

      if (removeLeading || removeTrailing) {
        result = result
          .split("\n")
          .map((line) => {
            if (removeLeading && removeTrailing) return line.trim();
            if (removeLeading) return line.trimStart();
            if (removeTrailing) return line.trimEnd();
            return line;
          })
          .join("\n");
      }
    }

    setOutput(result);

    const originalChars = input.length;
    const newChars = result.length;
    const removed = originalChars - newChars;
    toast.success(`Removed ${removed} characters`);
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
                    id="leading"
                    checked={removeLeading}
                    onCheckedChange={setRemoveLeading}
                    disabled={removeAllSpaces}
                  />
                  <Label htmlFor="leading">Remove leading spaces</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="trailing"
                    checked={removeTrailing}
                    onCheckedChange={setRemoveTrailing}
                    disabled={removeAllSpaces}
                  />
                  <Label htmlFor="trailing">Remove trailing spaces</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="blank"
                    checked={removeBlankLines}
                    onCheckedChange={setRemoveBlankLines}
                    disabled={removeAllSpaces}
                  />
                  <Label htmlFor="blank">Remove blank lines</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="multiple"
                    checked={reduceMultipleSpaces}
                    onCheckedChange={setReduceMultipleSpaces}
                    disabled={removeAllSpaces}
                  />
                  <Label htmlFor="multiple">Reduce multiple spaces</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="tabs"
                    checked={removeTabs}
                    onCheckedChange={setRemoveTabs}
                    disabled={removeAllSpaces}
                  />
                  <Label htmlFor="tabs">Convert tabs to spaces</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="all"
                    checked={removeAllSpaces}
                    onCheckedChange={setRemoveAllSpaces}
                  />
                  <Label htmlFor="all">Remove ALL whitespace</Label>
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
                  placeholder="Paste text with extra whitespace..."
                  className="font-mono text-sm min-h-[300px]"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {input.length} characters, {input.split("\n").length} lines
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
                  placeholder="Cleaned text will appear here..."
                  className="font-mono text-sm min-h-[300px]"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {output.length} characters,{" "}
                  {output ? output.split("\n").length : 0} lines
                </p>
              </CardContent>
            </Card>
          </div>

          <Button onClick={process} className="w-full">
            Remove Whitespace
          </Button>
        </div>
      </div>
    </div>
  );
}
