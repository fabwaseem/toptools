"use client";

import { useState, useMemo } from "react";
import { Diff, Copy, Trash2 } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";

interface DiffLine {
  type: "added" | "removed" | "unchanged";
  content: string;
  lineNumber?: number;
}

export function CodeDiffChecker() {
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");

  const diff = useMemo(() => {
    if (!text1 && !text2) return [];

    const lines1 = text1.split("\n");
    const lines2 = text2.split("\n");
    const diff: DiffLine[] = [];
    const maxLen = Math.max(lines1.length, lines2.length);

    for (let i = 0; i < maxLen; i++) {
      const line1 = lines1[i];
      const line2 = lines2[i];

      if (line1 === undefined) {
        diff.push({ type: "added", content: line2 || "", lineNumber: i + 1 });
      } else if (line2 === undefined) {
        diff.push({ type: "removed", content: line1 || "", lineNumber: i + 1 });
      } else if (line1 === line2) {
        diff.push({ type: "unchanged", content: line1, lineNumber: i + 1 });
      } else {
        diff.push({ type: "removed", content: line1, lineNumber: i + 1 });
        diff.push({ type: "added", content: line2, lineNumber: i + 1 });
      }
    }

    return diff;
  }, [text1, text2]);

  const stats = useMemo(() => {
    const added = diff.filter((d) => d.type === "added").length;
    const removed = diff.filter((d) => d.type === "removed").length;
    const unchanged = diff.filter((d) => d.type === "unchanged").length;
    return { added, removed, unchanged };
  }, [diff]);

  const clear = () => {
    setText1("");
    setText2("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Diff className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Code Diff Checker
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Compare code files and find differences
            </p>
          </div>

          {/* Stats */}
          {diff.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-green-600">{stats.added}</p>
                    <p className="text-xs text-muted-foreground">Added</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-600">{stats.removed}</p>
                    <p className="text-xs text-muted-foreground">Removed</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.unchanged}</p>
                    <p className="text-xs text-muted-foreground">Unchanged</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Input */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Original</CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={text1}
                  onChange={(e) => setText1(e.target.value)}
                  placeholder="Original code..."
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Modified</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={text2}
                  onChange={(e) => setText2(e.target.value)}
                  placeholder="Modified code..."
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>
          </div>

          {/* Diff Result */}
          {diff.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Difference</CardTitle>
                <CardDescription>Line-by-line comparison</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 font-mono text-sm">
                  {diff.map((line, index) => (
                    <div
                      key={index}
                      className={`p-2 rounded ${
                        line.type === "added"
                          ? "bg-green-500/20 border-l-4 border-green-500"
                          : line.type === "removed"
                          ? "bg-red-500/20 border-l-4 border-red-500"
                          : "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <Badge
                          variant={
                            line.type === "added"
                              ? "default"
                              : line.type === "removed"
                              ? "destructive"
                              : "outline"
                          }
                          className="w-16 shrink-0"
                        >
                          {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
                        </Badge>
                        <span className="flex-1">{line.content || "(empty line)"}</span>
                      </div>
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
