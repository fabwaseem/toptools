"use client";

import { useState } from "react";
import { FileSearch, Upload, Copy, Check, Trash2, Loader2 } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function PlagiarismChecker() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    similarity: number;
    sources: Array<{ url: string; similarity: number }>;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const checkPlagiarism = async () => {
    if (!input.trim()) {
      toast.error("Please enter text to check");
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      // Note: Plagiarism checking requires server-side API or third-party service
      // This is a placeholder implementation
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Simulate plagiarism check results
      const similarity = Math.floor(Math.random() * 30); // 0-30% similarity
      const sources =
        similarity > 10
          ? [
              {
                url: "https://example.com/article1",
                similarity: Math.floor(similarity * 0.6),
              },
              {
                url: "https://example.com/article2",
                similarity: Math.floor(similarity * 0.4),
              },
            ]
          : [];

      setResults({
        similarity,
        sources,
      });

      if (similarity < 10) {
        toast.success("No significant plagiarism detected");
      } else {
        toast.error(`Found ${similarity}% similarity with other sources`);
      }
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyText = async () => {
    if (!input) return;
    try {
      await navigator.clipboard.writeText(input);
      setCopied(true);
      toast.success("Text copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setInput("");
    setResults(null);
    toast.success("Cleared");
  };

  const wordCount = input
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <FileSearch className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Plagiarism Checker
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Check text for plagiarism
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Text to Check</CardTitle>
                  <CardDescription>{wordCount} words</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={copyText}>
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your text here to check for plagiarism..."
                className="min-h-[300px]"
              />
            </CardContent>
          </Card>

          {/* Action */}
          <Card>
            <CardContent className="pt-6">
              <Button
                onClick={checkPlagiarism}
                disabled={loading || !input.trim()}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <FileSearch className="h-4 w-4 mr-2" />
                )}
                Check for Plagiarism
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {results && (
            <Card>
              <CardHeader>
                <CardTitle>Plagiarism Check Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Similarity Score</Label>
                    <Badge
                      variant={
                        results.similarity < 10
                          ? "default"
                          : results.similarity < 25
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {results.similarity}%
                    </Badge>
                  </div>
                  <Progress value={results.similarity} className="h-2" />
                </div>

                {results.similarity >= 10 && (
                  <Alert
                    variant={
                      results.similarity >= 25 ? "destructive" : "default"
                    }
                  >
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>
                      {results.similarity >= 25
                        ? "High Similarity Detected"
                        : "Moderate Similarity Detected"}
                    </AlertTitle>
                    <AlertDescription>
                      Your text shows {results.similarity}% similarity with
                      other sources.
                      {results.similarity >= 25 &&
                        " Consider rewriting or citing sources."}
                    </AlertDescription>
                  </Alert>
                )}

                {results.sources.length > 0 && (
                  <div>
                    <Label className="mb-2 block">Similar Sources</Label>
                    <div className="space-y-2">
                      {results.sources.map((source, index) => (
                        <div
                          key={index}
                          className="p-3 rounded border flex items-center justify-between"
                        >
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline"
                          >
                            {source.url}
                          </a>
                          <Badge variant="outline">{source.similarity}%</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Plagiarism Checking</AlertTitle>
            <AlertDescription>
              Plagiarism checking requires server-side API access or integration
              with services like Copyscape, Grammarly API, or Turnitin. This
              tool demonstrates the interface. For production use, implement a
              backend API that compares text against web sources or a database
              of documents.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
