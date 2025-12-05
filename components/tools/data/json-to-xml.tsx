"use client";

import { useState } from "react";
import { FileJson, Copy, Check, Trash2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

function jsonToXml(obj: unknown, rootName = "root", indent = 0): string {
  const spaces = "  ".repeat(indent);

  if (obj === null) return `${spaces}<${rootName}></${rootName}>`;
  if (typeof obj !== "object") {
    const escaped = String(obj)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return `${spaces}<${rootName}>${escaped}</${rootName}>`;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => jsonToXml(item, rootName, indent)).join("\n");
  }

  const entries = Object.entries(obj as Record<string, unknown>);
  if (entries.length === 0) return `${spaces}<${rootName}></${rootName}>`;

  const children = entries
    .map(([key, value]) => {
      const safeName = key.replace(/[^a-zA-Z0-9_-]/g, "_");
      return jsonToXml(value, safeName, indent + 1);
    })
    .join("\n");

  return `${spaces}<${rootName}>\n${children}\n${spaces}</${rootName}>`;
}

export function JSONToXML() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [rootElement, setRootElement] = useState("root");
  const [addDeclaration, setAddDeclaration] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const convert = () => {
    try {
      const parsed = JSON.parse(input);
      let xml = jsonToXml(parsed, rootElement);

      if (addDeclaration) {
        xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
      }

      setOutput(xml);
      setError(null);
      toast.success("Converted to XML");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const copyOutput = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
    setOutput("");
    setError(null);
  };

  const sampleJSON = () => {
    setInput(JSON.stringify({
      person: {
        name: "John Doe",
        age: 30,
        email: "john@example.com",
        address: {
          street: "123 Main St",
          city: "New York"
        },
        hobbies: ["reading", "coding"]
      }
    }, null, 2));
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-6 items-center">
                <div className="flex items-center gap-2">
                  <Label htmlFor="root">Root Element:</Label>
                  <input
                    id="root"
                    type="text"
                    value={rootElement}
                    onChange={(e) => setRootElement(e.target.value || "root")}
                    className="w-32 px-2 py-1 border rounded text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="declaration"
                    checked={addDeclaration}
                    onCheckedChange={setAddDeclaration}
                  />
                  <Label htmlFor="declaration" className="font-normal cursor-pointer">
                    Add XML declaration
                  </Label>
                </div>
                <div className="flex gap-2 ml-auto">
                  <Button onClick={convert}>
                    <ArrowRight className="h-4 w-4 mr-2" />
                    Convert
                  </Button>
                  <Button variant="ghost" onClick={sampleJSON}>
                    Sample
                  </Button>
                  <Button variant="ghost" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Error */}
          {error && (
            <Card className="border-destructive">
              <CardContent className="p-4">
                <p className="text-destructive text-sm font-mono">{error}</p>
              </CardContent>
            </Card>
          )}

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <Label className="mb-2 block">Input (JSON)</Label>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder='{"key": "value"}'
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Output (XML)</Label>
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
                  className="min-h-[400px] font-mono text-sm bg-muted/50"
                  placeholder="XML output will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

