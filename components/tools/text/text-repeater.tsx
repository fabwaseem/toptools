"use client";

import { useState } from "react";
import { Repeat, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export function TextRepeater() {
  const [text, setText] = useState("");
  const [count, setCount] = useState(5);
  const [separator, setSeparator] = useState("\\n");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  // Options
  const [addNumbers, setAddNumbers] = useState(false);
  const [startNumber, setStartNumber] = useState(1);

  const repeat = () => {
    if (!text.trim()) {
      toast.error("Enter text to repeat");
      return;
    }

    // Parse separator
    let sep = separator
      .replace(/\\n/g, "\n")
      .replace(/\\t/g, "\t")
      .replace(/\\r/g, "\r");

    const results: string[] = [];
    for (let i = 0; i < count; i++) {
      let line = text;
      if (addNumbers) {
        line = `${startNumber + i}. ${line}`;
      }
      results.push(line);
    }

    setOutput(results.join(sep));
    toast.success(`Text repeated ${count} times`);
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setText("");
    setOutput("");
    setCount(5);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Text to Repeat</CardTitle>
                <Button variant="ghost" size="sm" onClick={clear}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text to repeat..."
                rows={3}
              />

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <Label htmlFor="count">Repeat Count</Label>
                  <Input
                    id="count"
                    type="number"
                    min={1}
                    max={10000}
                    value={count}
                    onChange={(e) =>
                      setCount(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="separator">Separator</Label>
                  <Input
                    id="separator"
                    value={separator}
                    onChange={(e) => setSeparator(e.target.value)}
                    placeholder="\n"
                    className="mt-1 font-mono"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Use \n for newline, \t for tab
                  </p>
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="numbers"
                      checked={addNumbers}
                      onCheckedChange={setAddNumbers}
                    />
                    <Label htmlFor="numbers">Add numbers</Label>
                  </div>
                </div>

                {addNumbers && (
                  <div>
                    <Label htmlFor="start">Start from</Label>
                    <Input
                      id="start"
                      type="number"
                      value={startNumber}
                      onChange={(e) =>
                        setStartNumber(parseInt(e.target.value) || 1)
                      }
                      className="mt-1"
                    />
                  </div>
                )}
              </div>

              <Button onClick={repeat} className="w-full">
                <Repeat className="h-4 w-4 mr-2" />
                Repeat Text
              </Button>
            </CardContent>
          </Card>

          {/* Output */}
          {output && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Output</CardTitle>
                  <Button variant="ghost" size="sm" onClick={copy}>
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={output}
                  readOnly
                  className="font-mono text-sm min-h-[200px]"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {output.length.toLocaleString()} characters
                </p>
              </CardContent>
            </Card>
          )}

          {/* Presets */}
          <Card>
            <CardContent className="p-4">
              <Label className="text-sm mb-2 block">Quick Presets</Label>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "10x", count: 10 },
                  { label: "50x", count: 50 },
                  { label: "100x", count: 100 },
                  { label: "500x", count: 500 },
                  { label: "1000x", count: 1000 },
                ].map((preset) => (
                  <Button
                    key={preset.count}
                    variant="outline"
                    size="sm"
                    onClick={() => setCount(preset.count)}
                  >
                    {preset.label}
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
