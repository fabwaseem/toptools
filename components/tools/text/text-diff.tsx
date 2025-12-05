"use client";

import { useState, useMemo } from "react";
import { GitCompare, Trash2, ArrowLeftRight } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface DiffLine {
  type: "same" | "added" | "removed";
  content: string;
  lineNumber: { old?: number; new?: number };
}

function computeDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText.split("\n");
  const newLines = newText.split("\n");
  const result: DiffLine[] = [];

  // Simple LCS-based diff algorithm
  const lcs: number[][] = [];
  for (let i = 0; i <= oldLines.length; i++) {
    lcs[i] = [];
    for (let j = 0; j <= newLines.length; j++) {
      if (i === 0 || j === 0) {
        lcs[i][j] = 0;
      } else if (oldLines[i - 1] === newLines[j - 1]) {
        lcs[i][j] = lcs[i - 1][j - 1] + 1;
      } else {
        lcs[i][j] = Math.max(lcs[i - 1][j], lcs[i][j - 1]);
      }
    }
  }

  // Backtrack to find diff
  let i = oldLines.length;
  let j = newLines.length;
  const stack: DiffLine[] = [];

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      stack.push({
        type: "same",
        content: oldLines[i - 1],
        lineNumber: { old: i, new: j },
      });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || lcs[i][j - 1] >= lcs[i - 1][j])) {
      stack.push({
        type: "added",
        content: newLines[j - 1],
        lineNumber: { new: j },
      });
      j--;
    } else {
      stack.push({
        type: "removed",
        content: oldLines[i - 1],
        lineNumber: { old: i },
      });
      i--;
    }
  }

  while (stack.length) {
    result.push(stack.pop()!);
  }

  return result;
}

export function TextDiff() {
  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [showLineNumbers, setShowLineNumbers] = useState(true);

  const diff = useMemo(() => {
    if (!original && !modified) return [];
    return computeDiff(original, modified);
  }, [original, modified]);

  const stats = useMemo(() => {
    const added = diff.filter((d) => d.type === "added").length;
    const removed = diff.filter((d) => d.type === "removed").length;
    const unchanged = diff.filter((d) => d.type === "same").length;
    return { added, removed, unchanged };
  }, [diff]);

  const swap = () => {
    const temp = original;
    setOriginal(modified);
    setModified(temp);
    toast.success("Texts swapped");
  };

  const clear = () => {
    setOriginal("");
    setModified("");
  };

  const loadSample = () => {
    setOriginal(`function greet(name) {
  console.log("Hello, " + name);
  return true;
}

const result = greet("World");`);
    setModified(`function greet(name, greeting = "Hello") {
  console.log(greeting + ", " + name + "!");
  return true;
}

// Call the function
const result = greet("World", "Hi");`);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-4">
                  {diff.length > 0 && (
                    <>
                      <Badge variant="secondary" className="bg-green-500/20 text-green-700 dark:text-green-400">
                        +{stats.added} added
                      </Badge>
                      <Badge variant="secondary" className="bg-red-500/20 text-red-700 dark:text-red-400">
                        -{stats.removed} removed
                      </Badge>
                      <Badge variant="secondary">
                        {stats.unchanged} unchanged
                      </Badge>
                    </>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={swap}>
                    <ArrowLeftRight className="h-4 w-4 mr-2" />
                    Swap
                  </Button>
                  <Button variant="ghost" onClick={loadSample}>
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

          {/* Input texts side by side */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <Label className="mb-2 block text-muted-foreground">
                  Original Text
                </Label>
                <Textarea
                  value={original}
                  onChange={(e) => setOriginal(e.target.value)}
                  placeholder="Enter original text..."
                  className="min-h-[200px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <Label className="mb-2 block text-muted-foreground">
                  Modified Text
                </Label>
                <Textarea
                  value={modified}
                  onChange={(e) => setModified(e.target.value)}
                  placeholder="Enter modified text..."
                  className="min-h-[200px] font-mono text-sm"
                />
              </CardContent>
            </Card>
          </div>

          {/* Diff output */}
          {diff.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <Label className="mb-4 block">Differences</Label>
                <div className="border rounded-lg overflow-hidden bg-muted/30">
                  <div className="overflow-x-auto">
                    <pre className="p-4 text-sm font-mono">
                      {diff.map((line, index) => (
                        <div
                          key={index}
                          className={`flex ${
                            line.type === "added"
                              ? "bg-green-500/20 text-green-700 dark:text-green-300"
                              : line.type === "removed"
                              ? "bg-red-500/20 text-red-700 dark:text-red-300"
                              : ""
                          }`}
                        >
                          {showLineNumbers && (
                            <span className="w-8 text-right pr-2 text-muted-foreground select-none shrink-0">
                              {line.lineNumber.old || " "}
                            </span>
                          )}
                          {showLineNumbers && (
                            <span className="w-8 text-right pr-2 text-muted-foreground select-none shrink-0">
                              {line.lineNumber.new || " "}
                            </span>
                          )}
                          <span className="w-6 text-center shrink-0">
                            {line.type === "added"
                              ? "+"
                              : line.type === "removed"
                              ? "-"
                              : " "}
                          </span>
                          <span className="flex-1 whitespace-pre">
                            {line.content || " "}
                          </span>
                        </div>
                      ))}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

