"use client";

import { useState, useCallback } from "react";
import { FileJson, Upload, Copy, Check, Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CSVToJSON() {
  const [csvInput, setCsvInput] = useState("");
  const [jsonOutput, setJsonOutput] = useState("");
  const [delimiter, setDelimiter] = useState(",");
  const [hasHeader, setHasHeader] = useState(true);
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseCSV = useCallback(
    (csv: string) => {
      setError(null);

      if (!csv.trim()) {
        setJsonOutput("");
        return;
      }

      try {
        const lines = csv.split(/\r?\n/).filter((line) => line.trim());
        if (lines.length === 0) {
          setJsonOutput("[]");
          return;
        }

        // Parse rows
        const parseRow = (row: string): string[] => {
          const result: string[] = [];
          let current = "";
          let inQuotes = false;

          for (let i = 0; i < row.length; i++) {
            const char = row[i];
            const nextChar = row[i + 1];

            if (char === '"' && inQuotes && nextChar === '"') {
              current += '"';
              i++;
            } else if (char === '"') {
              inQuotes = !inQuotes;
            } else if (char === delimiter && !inQuotes) {
              result.push(trimWhitespace ? current.trim() : current);
              current = "";
            } else {
              current += char;
            }
          }
          result.push(trimWhitespace ? current.trim() : current);
          return result;
        };

        const rows = lines.map(parseRow);

        let jsonResult: any[];

        if (hasHeader && rows.length > 1) {
          const headers = rows[0];
          const data = rows.slice(1);

          jsonResult = data.map((row) => {
            const obj: Record<string, string> = {};
            headers.forEach((header, i) => {
              obj[header] = row[i] || "";
            });
            return obj;
          });
        } else {
          jsonResult = rows;
        }

        setJsonOutput(JSON.stringify(jsonResult, null, 2));
      } catch (e: any) {
        setError(e.message || "Failed to parse CSV");
        setJsonOutput("");
      }
    },
    [delimiter, hasHeader, trimWhitespace]
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      setCsvInput(content);
      parseCSV(content);
    };
    reader.onerror = () => toast.error("Failed to read file");
    reader.readAsText(file);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(jsonOutput);
    setCopied(true);
    toast.success("JSON copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadJSON = () => {
    const blob = new Blob([jsonOutput], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON file downloaded");
  };

  const clear = () => {
    setCsvInput("");
    setJsonOutput("");
    setError(null);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-6">
                <div className="space-y-2">
                  <Label>Delimiter</Label>
                  <Select value={delimiter} onValueChange={setDelimiter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=",">Comma (,)</SelectItem>
                      <SelectItem value=";">Semicolon (;)</SelectItem>
                      <SelectItem value="\t">Tab</SelectItem>
                      <SelectItem value="|">Pipe (|)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="header"
                    checked={hasHeader}
                    onCheckedChange={setHasHeader}
                  />
                  <Label htmlFor="header" className="font-normal cursor-pointer">
                    First row is header
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="trim"
                    checked={trimWhitespace}
                    onCheckedChange={setTrimWhitespace}
                  />
                  <Label htmlFor="trim" className="font-normal cursor-pointer">
                    Trim whitespace
                  </Label>
                </div>

                <div className="ml-auto">
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="csv-upload"
                  />
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById("csv-upload")?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload CSV
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* CSV Input */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">CSV Input</CardTitle>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={csvInput}
                  onChange={(e) => {
                    setCsvInput(e.target.value);
                    parseCSV(e.target.value);
                  }}
                  placeholder={`name,age,city
John,30,New York
Jane,25,Los Angeles
Bob,35,Chicago`}
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            {/* JSON Output */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">JSON Output</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={downloadJSON}
                      disabled={!jsonOutput}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyToClipboard}
                      disabled={!jsonOutput}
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
                </div>
              </CardHeader>
              <CardContent>
                {error ? (
                  <div className="min-h-[400px] p-4 rounded-md border-2 border-destructive/50 bg-destructive/10 text-destructive text-sm font-mono">
                    Error: {error}
                  </div>
                ) : (
                  <Textarea
                    value={jsonOutput}
                    readOnly
                    placeholder="JSON output will appear here..."
                    className="min-h-[400px] font-mono text-sm bg-muted/50"
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

