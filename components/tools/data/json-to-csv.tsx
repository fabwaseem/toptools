"use client";

import { useState } from "react";
import { FileJson, Table, Copy, Download } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export function JsonToCsv() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [delimiter, setDelimiter] = useState(",");

  const convert = () => {
    if (!input.trim()) {
      toast.error("Enter JSON data");
      return;
    }

    try {
      const data = JSON.parse(input);
      const array = Array.isArray(data) ? data : [data];

      if (array.length === 0) {
        setOutput("");
        return;
      }

      // Get all unique keys from all objects
      const keys = [...new Set(array.flatMap((obj) => Object.keys(obj)))];

      const lines: string[] = [];

      if (includeHeaders) {
        lines.push(keys.map(escapeValue).join(delimiter));
      }

      for (const item of array) {
        const row = keys.map((key) => {
          const value = item[key];
          if (value === null || value === undefined) return "";
          if (typeof value === "object") return escapeValue(JSON.stringify(value));
          return escapeValue(String(value));
        });
        lines.push(row.join(delimiter));
      }

      setOutput(lines.join("\n"));
      toast.success("Converted to CSV");
    } catch (error) {
      toast.error("Invalid JSON format");
    }
  };

  const escapeValue = (value: string): string => {
    if (value.includes(delimiter) || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  };

  const download = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded");
  };

  const loadSample = () => {
    setInput(JSON.stringify([
      { name: "John Doe", age: 30, email: "john@example.com", city: "New York" },
      { name: "Jane Smith", age: 25, email: "jane@example.com", city: "Los Angeles" },
      { name: "Bob Wilson", age: 35, email: "bob@example.com", city: "Chicago" },
    ], null, 2));
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    id="headers"
                    checked={includeHeaders}
                    onCheckedChange={setIncludeHeaders}
                  />
                  <Label htmlFor="headers">Include headers</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Label>Delimiter:</Label>
                  <select
                    value={delimiter}
                    onChange={(e) => setDelimiter(e.target.value)}
                    className="border rounded px-2 py-1 bg-background"
                  >
                    <option value=",">Comma (,)</option>
                    <option value=";">Semicolon (;)</option>
                    <option value="\t">Tab</option>
                    <option value="|">Pipe (|)</option>
                  </select>
                </div>
                <Button variant="outline" size="sm" onClick={loadSample}>
                  Load Sample
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileJson className="h-5 w-5" />
                  JSON Input
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste JSON array here..."
                  className="font-mono text-sm min-h-[300px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Table className="h-5 w-5" />
                    CSV Output
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={copy} disabled={!output}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={download} disabled={!output}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={output}
                  readOnly
                  placeholder="CSV output will appear here..."
                  className="font-mono text-sm min-h-[300px]"
                />
              </CardContent>
            </Card>
          </div>

          <Button onClick={convert} className="w-full">
            Convert to CSV
          </Button>
        </div>
      </div>
    </div>
  );
}

