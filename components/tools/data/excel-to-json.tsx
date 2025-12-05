"use client";

import { useState } from "react";
import { FileSpreadsheet, Upload, Copy, Check } from "lucide-react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function ExceltoJSON() {
  const [csv, setCsv] = useState("");
  const [json, setJson] = useState("");
  const [copied, setCopied] = useState(false);

  const convert = () => {
    try {
      const lines = csv.trim().split("\n");
      if (lines.length < 2) {
        toast.error("CSV must have at least a header and one data row");
        return;
      }

      const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
      const data = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
        const obj: Record<string, string> = {};
        headers.forEach((header, index) => {
          obj[header] = values[index] || "";
        });
        data.push(obj);
      }

      setJson(JSON.stringify(data, null, 2));
      toast.success("Converted to JSON");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }
  };

  const copyJSON = async () => {
    if (!json) return;
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      toast.success("JSON copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <FileSpreadsheet className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Excel to JSON</h1>
            </div>
            <p className="text-muted-foreground mt-2">Convert Excel CSV to JSON format</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>CSV Input</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={csv}
                onChange={(e) => setCsv(e.target.value)}
                placeholder='name,age,city\n"John",30,"New York"\n"Jane",25,"London"'
                className="min-h-[200px] font-mono"
              />
              <Button onClick={convert} className="w-full">
                Convert to JSON
              </Button>
            </CardContent>
          </Card>

          {json && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>JSON Output</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyJSON}>
                    {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={json}
                  readOnly
                  className="min-h-[200px] font-mono bg-muted"
                />
              </CardContent>
            </Card>
          )}

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Excel to JSON</AlertTitle>
            <AlertDescription>
              This tool converts CSV format (which can be exported from Excel) to JSON.
              For full Excel file parsing (.xlsx), use a library like xlsx or exceljs.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
