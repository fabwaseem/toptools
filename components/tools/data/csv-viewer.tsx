"use client";

import { useState, useRef, useMemo } from "react";
import { Table, Upload, Download, Trash2, Search, ArrowUpDown } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface CSVData {
  headers: string[];
  rows: string[][];
}

function parseCSV(text: string, delimiter = ","): CSVData {
  const lines = text.trim().split("\n");
  if (lines.length === 0) return { headers: [], rows: [] };

  // Parse headers
  const headers = parseCSVLine(lines[0], delimiter);

  // Parse rows
  const rows = lines.slice(1).map((line) => parseCSVLine(line, delimiter));

  return { headers, rows };
}

function parseCSVLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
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
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

export function CSVViewer() {
  const [csvData, setCsvData] = useState<CSVData | null>(null);
  const [fileName, setFileName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortColumn, setSortColumn] = useState<number | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [delimiter, setDelimiter] = useState(",");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const data = parseCSV(text, delimiter);
      setCsvData(data);
      toast.success(`Loaded ${data.rows.length} rows`);
    };
    reader.readAsText(file);
  };

  const handleTextInput = (text: string) => {
    if (!text.trim()) {
      setCsvData(null);
      return;
    }
    const data = parseCSV(text, delimiter);
    setCsvData(data);
  };

  const filteredAndSortedRows = useMemo(() => {
    if (!csvData) return [];

    let rows = [...csvData.rows];

    // Filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      rows = rows.filter((row) =>
        row.some((cell) => cell.toLowerCase().includes(search))
      );
    }

    // Sort
    if (sortColumn !== null) {
      rows.sort((a, b) => {
        const aVal = a[sortColumn] || "";
        const bVal = b[sortColumn] || "";

        // Try numeric sort
        const aNum = parseFloat(aVal);
        const bNum = parseFloat(bVal);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortDirection === "asc" ? aNum - bNum : bNum - aNum;
        }

        // String sort
        return sortDirection === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      });
    }

    return rows;
  }, [csvData, searchTerm, sortColumn, sortDirection]);

  const handleSort = (columnIndex: number) => {
    if (sortColumn === columnIndex) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(columnIndex);
      setSortDirection("asc");
    }
  };

  const downloadCSV = () => {
    if (!csvData) return;

    const rows = [csvData.headers, ...filteredAndSortedRows];
    const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || "data.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded");
  };

  const clear = () => {
    setCsvData(null);
    setFileName("");
    setSearchTerm("");
    setSortColumn(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const loadSample = () => {
    const sampleCSV = `Name,Age,City,Email,Salary
John Doe,32,New York,john@example.com,75000
Jane Smith,28,Los Angeles,jane@example.com,82000
Bob Johnson,45,Chicago,bob@example.com,95000
Alice Williams,35,Houston,alice@example.com,78000
Charlie Brown,29,Phoenix,charlie@example.com,68000`;
    handleTextInput(sampleCSV);
    setFileName("sample.csv");
    toast.success("Sample data loaded");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Upload/Controls */}
          <Card>
            <CardContent className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div className="flex flex-wrap gap-4 items-center">
                <Button onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload CSV
                </Button>
                <Button variant="outline" onClick={loadSample}>
                  Load Sample
                </Button>

                <div className="flex items-center gap-2">
                  <Label>Delimiter:</Label>
                  <select
                    value={delimiter}
                    onChange={(e) => setDelimiter(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                  >
                    <option value=",">Comma (,)</option>
                    <option value=";">Semicolon (;)</option>
                    <option value="\t">Tab</option>
                    <option value="|">Pipe (|)</option>
                  </select>
                </div>

                {csvData && (
                  <>
                    <Button variant="outline" onClick={downloadCSV}>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button variant="ghost" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </>
                )}
              </div>

              {fileName && (
                <div className="mt-4 flex items-center gap-4">
                  <Badge variant="secondary">{fileName}</Badge>
                  {csvData && (
                    <span className="text-sm text-muted-foreground">
                      {csvData.headers.length} columns × {csvData.rows.length} rows
                    </span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Search and Table */}
          {csvData && (
            <>
              {/* Search */}
              <Card>
                <CardContent className="p-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search across all columns..."
                      className="pl-10"
                    />
                  </div>
                  {searchTerm && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Showing {filteredAndSortedRows.length} of {csvData.rows.length} rows
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left p-3 text-muted-foreground">#</th>
                          {csvData.headers.map((header, i) => (
                            <th
                              key={i}
                              className="text-left p-3 font-medium cursor-pointer hover:bg-muted"
                              onClick={() => handleSort(i)}
                            >
                              <div className="flex items-center gap-1">
                                {header}
                                <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                                {sortColumn === i && (
                                  <span className="text-xs">
                                    {sortDirection === "asc" ? "↑" : "↓"}
                                  </span>
                                )}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAndSortedRows.map((row, rowIndex) => (
                          <tr key={rowIndex} className="border-b hover:bg-muted/30">
                            <td className="p-3 text-muted-foreground">
                              {rowIndex + 1}
                            </td>
                            {row.map((cell, cellIndex) => (
                              <td key={cellIndex} className="p-3">
                                {cell || <span className="text-muted-foreground italic">empty</span>}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Empty State */}
          {!csvData && (
            <Card>
              <CardContent className="p-12 text-center">
                <Table className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">No CSV data loaded</p>
                <p className="text-muted-foreground">
                  Upload a CSV file or load the sample data to get started
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

