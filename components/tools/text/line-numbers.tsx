"use client";

import { useState } from "react";
import { ListOrdered, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Mode = "add" | "remove";

export function LineNumbers() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<Mode>("add");
  const [startNumber, setStartNumber] = useState(1);
  const [separator, setSeparator] = useState(". ");
  const [padNumbers, setPadNumbers] = useState(true);
  const [skipEmpty, setSkipEmpty] = useState(false);
  const [copied, setCopied] = useState(false);

  const process = () => {
    if (!input.trim()) {
      setOutput("");
      return;
    }

    const lines = input.split("\n");

    if (mode === "add") {
      const maxDigits = (startNumber + lines.length - 1).toString().length;
      let lineNum = startNumber;

      const result = lines.map((line) => {
        if (skipEmpty && line.trim() === "") {
          return line;
        }

        const num = padNumbers
          ? lineNum.toString().padStart(maxDigits, " ")
          : lineNum.toString();
        lineNum++;
        return `${num}${separator}${line}`;
      });

      setOutput(result.join("\n"));
      toast.success("Line numbers added");
    } else {
      // Remove line numbers
      const result = lines.map((line) => {
        // Match common line number patterns
        return line.replace(/^\s*\d+[\.\)\:\-\|\s]+/, "");
      });

      setOutput(result.join("\n"));
      toast.success("Line numbers removed");
    }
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
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <Label>Mode</Label>
                  <Select
                    value={mode}
                    onValueChange={(v) => setMode(v as Mode)}
                  >
                    <SelectTrigger className="w-40 mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="add">Add Numbers</SelectItem>
                      <SelectItem value="remove">Remove Numbers</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {mode === "add" && (
                  <>
                    <div>
                      <Label htmlFor="start">Start</Label>
                      <Input
                        id="start"
                        type="number"
                        value={startNumber}
                        onChange={(e) =>
                          setStartNumber(parseInt(e.target.value) || 1)
                        }
                        className="w-20 mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="separator">Separator</Label>
                      <Input
                        id="separator"
                        value={separator}
                        onChange={(e) => setSeparator(e.target.value)}
                        className="w-24 mt-1"
                        placeholder=". "
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Switch
                        id="pad"
                        checked={padNumbers}
                        onCheckedChange={setPadNumbers}
                      />
                      <Label htmlFor="pad">Pad numbers</Label>
                    </div>

                    <div className="flex items-center gap-2">
                      <Switch
                        id="skip"
                        checked={skipEmpty}
                        onCheckedChange={setSkipEmpty}
                      />
                      <Label htmlFor="skip">Skip empty lines</Label>
                    </div>
                  </>
                )}

                <div className="ml-auto flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={swap}
                    disabled={!output}
                  >
                    Swap
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Input</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter or paste text..."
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
              </CardHeader>
              <CardContent>
                <Textarea
                  value={output}
                  readOnly
                  placeholder="Result will appear here..."
                  className="font-mono text-sm min-h-[300px]"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {output ? output.split("\n").length : 0} lines
                </p>
              </CardContent>
            </Card>
          </div>

          <Button onClick={process} className="w-full">
            {mode === "add" ? "Add Line Numbers" : "Remove Line Numbers"}
          </Button>
        </div>
      </div>
    </div>
  );
}
