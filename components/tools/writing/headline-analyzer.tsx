"use client";

import { useState, useMemo } from "react";
import { Heading, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

interface AnalysisResult {
  score: number;
  wordCount: number;
  characterCount: number;
  hasNumber: boolean;
  hasPowerWord: boolean;
  hasEmotionalWord: boolean;
  startsWithNumber: boolean;
  suggestions: string[];
}

const powerWords = [
  "ultimate",
  "essential",
  "complete",
  "proven",
  "secret",
  "powerful",
  "amazing",
  "incredible",
];
const emotionalWords = [
  "love",
  "hate",
  "fear",
  "joy",
  "anger",
  "surprise",
  "disgust",
  "sadness",
];

export function HeadlineAnalyzer() {
  const [headline, setHeadline] = useState("");
  const [copied, setCopied] = useState(false);

  const analysis = useMemo<AnalysisResult | null>(() => {
    if (!headline.trim()) return null;

    const words = headline.trim().split(/\s+/);
    const wordCount = words.length;
    const characterCount = headline.length;
    const hasNumber = /\d/.test(headline);
    const hasPowerWord = powerWords.some((word) =>
      headline.toLowerCase().includes(word)
    );
    const hasEmotionalWord = emotionalWords.some((word) =>
      headline.toLowerCase().includes(word)
    );
    const startsWithNumber = /^\d/.test(headline.trim());

    let score = 0;
    const suggestions: string[] = [];

    // Scoring
    if (wordCount >= 6 && wordCount <= 10) score += 20;
    else if (wordCount < 6)
      suggestions.push("Consider adding more words (6-10 words is optimal)");
    else suggestions.push("Consider shortening (6-10 words is optimal)");

    if (characterCount >= 40 && characterCount <= 60) score += 20;
    else if (characterCount < 40)
      suggestions.push("Consider adding more characters (40-60 is optimal)");
    else suggestions.push("Consider shortening (40-60 characters is optimal)");

    if (hasNumber) score += 15;
    else suggestions.push("Consider adding a number for better engagement");

    if (hasPowerWord) score += 15;
    else
      suggestions.push(
        "Consider adding a power word (ultimate, essential, proven, etc.)"
      );

    if (hasEmotionalWord) score += 15;
    else suggestions.push("Consider adding an emotional word");

    if (!startsWithNumber) score += 15;
    else
      suggestions.push(
        "Headlines starting with numbers can be effective, but vary your approach"
      );

    return {
      score: Math.min(100, score),
      wordCount,
      characterCount,
      hasNumber,
      hasPowerWord,
      hasEmotionalWord,
      startsWithNumber,
      suggestions,
    };
  }, [headline]);

  const copyHeadline = async () => {
    if (!headline) return;
    try {
      await navigator.clipboard.writeText(headline);
      setCopied(true);
      toast.success("Headline copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setHeadline("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Heading className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Headline Analyzer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Score and improve your headlines
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Headline</CardTitle>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={copyHeadline}>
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
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Enter your headline..."
                className="text-lg"
              />
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {analysis && (
            <Card>
              <CardHeader>
                <CardTitle>Analysis Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Score */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Headline Score</Label>
                    <Badge
                      variant={
                        analysis.score >= 70
                          ? "default"
                          : analysis.score >= 50
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {analysis.score}/100
                    </Badge>
                  </div>
                  <Progress value={analysis.score} className="h-3" />
                  {analysis.score >= 70 && (
                    <Alert className="mt-2">
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertDescription>
                        Great headline! This should perform well.
                      </AlertDescription>
                    </Alert>
                  )}
                  {analysis.score < 50 && (
                    <Alert variant="destructive" className="mt-2">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Consider improving your headline for better engagement.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Words
                    </Label>
                    <p className="text-lg font-bold">{analysis.wordCount}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Characters
                    </Label>
                    <p className="text-lg font-bold">
                      {analysis.characterCount}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Has Number
                    </Label>
                    <p className="text-lg font-bold">
                      {analysis.hasNumber ? "✓" : "✗"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Power Word
                    </Label>
                    <p className="text-lg font-bold">
                      {analysis.hasPowerWord ? "✓" : "✗"}
                    </p>
                  </div>
                </div>

                {/* Suggestions */}
                {analysis.suggestions.length > 0 && (
                  <div>
                    <Label className="mb-2 block">Suggestions</Label>
                    <div className="space-y-2">
                      {analysis.suggestions.map((suggestion, index) => (
                        <Alert key={index}>
                          <Info className="h-4 w-4" />
                          <AlertDescription>{suggestion}</AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
