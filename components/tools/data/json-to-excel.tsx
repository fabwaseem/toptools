"use client";

import { useState } from "react";
import { FileSpreadsheet, Download, Copy, Check } from "lucide-react";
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

export function JSONtoExcel() {
  const [json, setJson] = useState("");
  const [csv, setCsv] = useState("");
  const [copied, setCopied] = useState(false);

  const convert = () => {
    try {
      const data = JSON.parse(json);
      const array = Array.isArray(data) ? data : [data];

      if (array.length === 0) {
        toast.error("JSON array is empty");
        return;
      }

      const headers = Object.keys(array[0]);
      const csvRows = [headers.join(",")];

      array.forEach((row) => {
        const values = headers.map((header) => {
          const value = row[header];
          return typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : value;
        });
        csvRows.push(values.join(","));
      });

      setCsv(csvRows.join("\n"));
      toast.success("Converted to CSV (Excel format)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }
  };

  const copyCSV = async () => {
    if (!csv) return;
    try {
      await navigator.clipboard.writeText(csv);
      setCopied(true);
      toast.success("CSV copied");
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
              <h1 className="text-3xl font-bold tracking-tight">JSON to Excel</h1>
            </div>
            <p className="text-muted-foreground mt-2">Convert JSON to Excel CSV format</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>JSON Input</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={json}
                onChange={(e) => setJson(e.target.value)}
                placeholder='[{"name":"John","age":30},{"name":"Jane","age":25}]'
                className="min-h-[200px] font-mono"
              />
              <Button onClick={convert} className="w-full">
                Convert to CSV
              </Button>
            </CardContent>
          </Card>

          {csv && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>CSV Output</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyCSV}>
                    {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={csv}
                  readOnly
                  className="min-h-[200px] font-mono bg-muted"
                />
              </CardContent>
            </Card>
          )}

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About JSON to Excel</AlertTitle>
            <AlertDescription>
              This tool converts JSON to CSV format which can be opened in Excel.
              For full Excel file generation (.xlsx), use a library like xlsx or exceljs.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
