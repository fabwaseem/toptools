"use client";

import { useState, useMemo } from "react";
import { Table, Copy, Check, Trash2, ArrowLeftRight, Download } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function JSONCSVConverterPage() {
  const [mode, setMode] = useState<"json-to-csv" | "csv-to-json">("json-to-csv");
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const convert = useMemo(() => {
    if (!input.trim()) return "";

    try {
      if (mode === "json-to-csv") {
        const data = JSON.parse(input);
        const array = Array.isArray(data) ? data : [data];

        if (array.length === 0) return "";

        const headers = Object.keys(array[0]);
        const csvRows = [headers.join(",")];

        for (const row of array) {
          const values = headers.map((header) => {
            const value = row[header];
            if (value === null || value === undefined) return "";
            const stringValue = String(value);
            return stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")
              ? `"${stringValue.replace(/"/g, '""')}"`
              : stringValue;
          });
          csvRows.push(values.join(","));
        }

        return csvRows.join("\n");
      } else {
        const lines = input.trim().split("\n");
        if (lines.length === 0) return "";

        const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
        const rows = lines.slice(1).map((line) => {
          const values: string[] = [];
          let current = "";
          let inQuotes = false;

          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
              if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
              } else {
                inQuotes = !inQuotes;
              }
            } else if (char === "," && !inQuotes) {
              values.push(current.trim());
              current = "";
            } else {
              current += char;
            }
          }
          values.push(current.trim());

          const obj: Record<string, string> = {};
          headers.forEach((header, index) => {
            obj[header] = values[index] || "";
          });
          return obj;
        });

        return JSON.stringify(rows, null, 2);
      }
    } catch (error: any) {
      return `Error: ${error.message}`;
    }
  }, [input, mode]);

  const copyResult = async () => {
    if (!convert) return;
    try {
      await navigator.clipboard.writeText(convert);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const download = () => {
    if (!convert) return;
    const blob = new Blob([convert], {
      type: mode === "json-to-csv" ? "text/csv" : "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `converted.${mode === "json-to-csv" ? "csv" : "json"}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("File downloaded");
  };

  const swap = () => {
    setInput(convert);
    setMode(mode === "json-to-csv" ? "csv-to-json" : "json-to-csv");
  };

  const clear = () => {
    setInput("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Table className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                JSON ↔ CSV Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert between JSON and CSV formats
            </p>
          </div>

          {/* Mode Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Conversion Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="json-to-csv">JSON → CSV</TabsTrigger>
                  <TabsTrigger value="csv-to-json">CSV → JSON</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Converter */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "json-to-csv" ? "JSON Input" : "CSV Input"}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    mode === "json-to-csv"
                      ? '[\n  {"name": "John", "age": 30},\n  {"name": "Jane", "age": 25}\n]'
                      : "name,age\nJohn,30\nJane,25"
                  }
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {mode === "json-to-csv" ? "CSV Output" : "JSON Output"}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={swap}>
                      <ArrowLeftRight className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={copyResult}>
                      {copied ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    {convert && !convert.startsWith("Error") && (
                      <Button variant="ghost" size="icon" onClick={download}>
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={convert}
                  readOnly
                  className="min-h-[400px] font-mono text-sm bg-muted"
                  placeholder="Converted data will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
