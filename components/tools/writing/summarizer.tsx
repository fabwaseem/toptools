"use client";

import { useState } from "react";
import { List, Copy, Check, Trash2, Loader2 } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function TextSummarizer() {
  const [input, setInput] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [length, setLength] = useState([50]); // Percentage
  const [copied, setCopied] = useState(false);

  const summarize = async () => {
    if (!input.trim()) {
      toast.error("Please enter text to summarize");
      return;
    }

    setLoading(true);
    setSummary("");

    try {
      // Simple extractive summarization (first N sentences)
      // In production, use an API like OpenAI, Hugging Face, or similar
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const sentences = input.split(/[.!?]+/).filter((s) => s.trim().length > 0);
      const targetLength = Math.max(1, Math.floor((sentences.length * length[0]) / 100));
      const selectedSentences = sentences.slice(0, targetLength);
      const result = selectedSentences.join(". ") + ".";

      setSummary(result);
      toast.success("Summary generated (basic algorithm - use AI API for better results)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      toast.success("Summary copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setInput("");
    setSummary("");
    toast.success("Cleared");
  };

  const wordCount = input.trim().split(/\s+/).filter((w) => w.length > 0).length;
  const summaryWordCount = summary.trim().split(/\s+/).filter((w) => w.length > 0).length;

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <List className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Text Summarizer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Summarize long text into key points
            </p>
          </div>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Summary Length</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Length: {length[0]}%</Label>
                  <Slider
                    value={length}
                    onValueChange={setLength}
                    min={10}
                    max={100}
                    step={5}
                    className="mt-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Original Text</CardTitle>
                  <div className="flex gap-2">
                    <span className="text-xs text-muted-foreground">{wordCount} words</span>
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
                  placeholder="Paste your text here..."
                  className="min-h-[400px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Summary</CardTitle>
                  <div className="flex gap-2">
                    <span className="text-xs text-muted-foreground">{summaryWordCount} words</span>
                    <Button variant="ghost" size="icon" onClick={copySummary}>
                      {copied ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={summary}
                  readOnly
                  className="min-h-[400px] bg-muted"
                  placeholder="Summary will appear here..."
                />
              </CardContent>
            </Card>
          </div>

          {/* Action */}
          <Card>
            <CardContent className="pt-6">
              <Button onClick={summarize} disabled={loading || !input.trim()} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <List className="h-4 w-4 mr-2" />
                )}
                Generate Summary
              </Button>
            </CardContent>
          </Card>

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Text Summarization</AlertTitle>
            <AlertDescription>
              This tool uses a basic extractive summarization algorithm. For production use,
              integrate with an AI API (OpenAI, Hugging Face, etc.) for abstractive summarization
              that produces more natural and comprehensive summaries.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
