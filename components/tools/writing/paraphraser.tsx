"use client";

import { useState } from "react";
import { RefreshCw, Copy, Check, Trash2, Loader2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type Tone = "formal" | "casual" | "academic" | "creative";

export function TextParaphraser() {
  const [input, setInput] = useState("");
  const [paraphrased, setParaphrased] = useState("");
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState<Tone>("formal");
  const [copied, setCopied] = useState(false);

  const paraphrase = async () => {
    if (!input.trim()) {
      toast.error("Please enter text to paraphrase");
      return;
    }

    setLoading(true);
    setParaphrased("");

    try {
      // Simple synonym replacement (basic implementation)
      // In production, use an AI API like OpenAI, Hugging Face, etc.
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Basic word replacement (simplified)
      const synonyms: Record<string, string[]> = {
        "good": ["excellent", "great", "fine", "superior"],
        "bad": ["poor", "terrible", "awful", "inferior"],
        "big": ["large", "huge", "enormous", "massive"],
        "small": ["tiny", "little", "miniature", "compact"],
        "important": ["significant", "crucial", "vital", "essential"],
      };

      let result = input;
      for (const [word, replacements] of Object.entries(synonyms)) {
        const regex = new RegExp(`\\b${word}\\b`, "gi");
        const replacement = replacements[Math.floor(Math.random() * replacements.length)];
        result = result.replace(regex, replacement);
      }

      // Add tone-based adjustments
      if (tone === "formal") {
        result = result.replace(/\bcan't\b/gi, "cannot");
        result = result.replace(/\bwon't\b/gi, "will not");
      } else if (tone === "casual") {
        result = result.replace(/\bcannot\b/gi, "can't");
        result = result.replace(/\bwill not\b/gi, "won't");
      }

      setParaphrased(result);
      toast.success("Text paraphrased (basic algorithm - use AI API for better results)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyParaphrased = async () => {
    if (!paraphrased) return;
    try {
      await navigator.clipboard.writeText(paraphrased);
      setCopied(true);
      toast.success("Paraphrased text copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setInput("");
    setParaphrased("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <RefreshCw className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Text Paraphraser
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Paraphrase and rewrite text
            </p>
          </div>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Paraphrase Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Tone</Label>
                  <Select value={tone} onValueChange={(v) => setTone(v as Tone)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="academic">Academic</SelectItem>
                      <SelectItem value="creative">Creative</SelectItem>
                    </SelectContent>
                  </Select>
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
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter text to paraphrase..."
                  className="min-h-[400px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Paraphrased Text</CardTitle>
                  <Button variant="ghost" size="icon" onClick={copyParaphrased}>
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={paraphrased}
                  readOnly
                  className="min-h-[400px] bg-muted"
                  placeholder="Paraphrased text will appear here..."
                />
              </CardContent>
            </Card>
          </div>

          {/* Action */}
          <Card>
            <CardContent className="pt-6">
              <Button onClick={paraphrase} disabled={loading || !input.trim()} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Paraphrase Text
              </Button>
            </CardContent>
          </Card>

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Text Paraphrasing</AlertTitle>
            <AlertDescription>
              This tool uses a basic synonym replacement algorithm. For production use,
              integrate with an AI API (OpenAI GPT, Hugging Face, etc.) for natural language
              paraphrasing that maintains meaning while changing wording and structure.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
