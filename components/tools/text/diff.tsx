"use client";

import { useState, useMemo } from "react";
import { Diff, ArrowLeftRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
interface DiffLine {
  type: "added" | "removed" | "unchanged";
  content: string;
  lineNumber: number;
}

export function TextDiff() {
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");

  const diffResult = useMemo(() => {
    if (!text1 && !text2) return [];

    const lines1 = text1.split("\n");
    const lines2 = text2.split("\n");
    const result: DiffLine[] = [];

    // Track which lines from text2 have been matched
    const matched2 = new Set<number>();

    // First pass: find exact matches and removals
    for (let i = 0; i < lines1.length; i++) {
      const line1 = lines1[i];
      let found = false;

      for (let j = 0; j < lines2.length; j++) {
        if (!matched2.has(j) && lines2[j] === line1) {
          // Add any unmatched lines from text2 before this match as additions
          for (let k = 0; k < j; k++) {
            if (!matched2.has(k)) {
              result.push({
                type: "added",
                content: lines2[k],
                lineNumber: k + 1,
              });
              matched2.add(k);
            }
          }

          result.push({
            type: "unchanged",
            content: line1,
            lineNumber: i + 1,
          });
          matched2.add(j);
          found = true;
          break;
        }
      }

      if (!found) {
        result.push({
          type: "removed",
          content: line1,
          lineNumber: i + 1,
        });
      }
    }

    // Add remaining unmatched lines from text2 as additions
    for (let j = 0; j < lines2.length; j++) {
      if (!matched2.has(j)) {
        result.push({
          type: "added",
          content: lines2[j],
          lineNumber: j + 1,
        });
      }
    }

    return result;
  }, [text1, text2]);

  const stats = useMemo(() => {
    const added = diffResult.filter((d) => d.type === "added").length;
    const removed = diffResult.filter((d) => d.type === "removed").length;
    const unchanged = diffResult.filter((d) => d.type === "unchanged").length;
    return { added, removed, unchanged };
  }, [diffResult]);

  const swapTexts = () => {
    const temp = text1;
    setText1(text2);
    setText2(temp);
  };

  const clearAll = () => {
    setText1("");
    setText2("");
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex justify-center gap-4 mb-6">
            <Button variant="outline" onClick={swapTexts}>
              <ArrowLeftRight className="mr-2 h-4 w-4" />
              Swap Texts
            </Button>
            <Button variant="outline" onClick={clearAll}>
              Clear All
            </Button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Original Text</CardTitle>
                <CardDescription>Enter the original text</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Paste or type original text here..."
                  value={text1}
                  onChange={(e) => setText1(e.target.value)}
                  className="min-h-[300px] resize-none font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Modified Text</CardTitle>
                <CardDescription>Enter the modified text</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Paste or type modified text here..."
                  value={text2}
                  onChange={(e) => setText2(e.target.value)}
                  className="min-h-[300px] resize-none font-mono text-sm"
                />
              </CardContent>
            </Card>
          </div>

          {(text1 || text2) && (
            <div className="mt-8 space-y-6">
              <div className="flex justify-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-red-500/20 border border-red-500" />
                  <span className="text-sm">Removed ({stats.removed})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-emerald-500/20 border border-emerald-500" />
                  <span className="text-sm">Added ({stats.added})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-muted border" />
                  <span className="text-sm">Unchanged ({stats.unchanged})</span>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Diff Result</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border overflow-hidden">
                    <div className="max-h-[500px] overflow-auto">
                      {diffResult.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">
                          Enter text in both fields to see the diff
                        </div>
                      ) : (
                        <div className="font-mono text-sm">
                          {diffResult.map((line, index) => (
                            <div
                              key={index}
                              className={cn(
                                "flex border-b last:border-b-0",
                                line.type === "added" &&
                                  "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                                line.type === "removed" &&
                                  "bg-red-500/10 text-red-700 dark:text-red-400",
                                line.type === "unchanged" && "bg-background"
                              )}
                            >
                              <div className="w-12 shrink-0 px-2 py-1 text-right text-muted-foreground border-r bg-muted/50">
                                {line.lineNumber}
                              </div>
                              <div className="w-8 shrink-0 px-2 py-1 text-center border-r bg-muted/30">
                                {line.type === "added" && "+"}
                                {line.type === "removed" && "-"}
                              </div>
                              <div className="flex-1 px-3 py-1 whitespace-pre-wrap break-all">
                                {line.content || " "}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
