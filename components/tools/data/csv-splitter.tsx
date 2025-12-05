"use client";

import { useState } from "react";
import { Split, Copy, Check, Download } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CSVSplitter() {
  const [csv, setCsv] = useState("");
  const [chunkSize, setChunkSize] = useState("100");
  const [chunks, setChunks] = useState<string[]>([]);

  const split = () => {
    if (!csv.trim()) {
      toast.error("Please enter CSV data");
      return;
    }

    const lines = csv.trim().split("\n");
    const header = lines[0];
    const data = lines.slice(1);
    const size = parseInt(chunkSize) || 100;
    const newChunks: string[] = [];

    for (let i = 0; i < data.length; i += size) {
      const chunk = [header, ...data.slice(i, i + size)].join("\n");
      newChunks.push(chunk);
    }

    setChunks(newChunks);
    toast.success(`Split into ${newChunks.length} chunks`);
  };

  const copyChunk = async (index: number) => {
    try {
      await navigator.clipboard.writeText(chunks[index]);
      toast.success(`Chunk ${index + 1} copied`);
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
              <Split className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">CSV Splitter</h1>
            </div>
            <p className="text-muted-foreground mt-2">Split large CSV files into smaller chunks</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>CSV Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Rows per chunk</Label>
                <Input
                  type="number"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(e.target.value)}
                  className="mt-1"
                />
              </div>
              <Textarea
                value={csv}
                onChange={(e) => setCsv(e.target.value)}
                placeholder="name,age\nJohn,30\nJane,25"
                className="min-h-[200px] font-mono"
              />
              <Button onClick={split} className="w-full">
                Split CSV
              </Button>
            </CardContent>
          </Card>

          {chunks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Chunks ({chunks.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {chunks.map((chunk, index) => (
                    <div key={index} className="p-3 rounded border flex items-center justify-between">
                      <span className="font-medium">Chunk {index + 1} ({chunk.split("\n").length - 1} rows)</span>
                      <Button variant="outline" size="sm" onClick={() => copyChunk(index)}>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
