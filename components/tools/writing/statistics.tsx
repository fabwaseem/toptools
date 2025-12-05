"use client";

import { useState, useMemo } from "react";
import { LineChart, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  avgWordLength: number;
  avgSentenceLength: number;
  readingTime: number;
  speakingTime: number;
  longestWord: string;
  shortestWord: string;
  uniqueWords: number;
  lexicalDensity: number;
}

function analyzeText(text: string): TextStats {
  if (!text.trim()) {
    return {
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      avgWordLength: 0,
      avgSentenceLength: 0,
      readingTime: 0,
      speakingTime: 0,
      longestWord: "",
      shortestWord: "",
      uniqueWords: 0,
      lexicalDensity: 0,
    };
  }

  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;

  const words = text.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;

  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;

  const lines = text.split("\n").length;

  const wordLengths = words.map(w => w.replace(/[^a-zA-Z]/g, "").length);
  const avgWordLength = wordCount > 0
    ? wordLengths.reduce((a, b) => a + b, 0) / wordCount
    : 0;

  const avgSentenceLength = sentences > 0 ? wordCount / sentences : 0;

  const readingTime = Math.ceil(wordCount / 200); // 200 WPM average
  const speakingTime = Math.ceil(wordCount / 150); // 150 WPM average

  const cleanWords = words.map(w => w.toLowerCase().replace(/[^a-zA-Z]/g, "")).filter(w => w.length > 0);
  const longestWord = cleanWords.reduce((a, b) => b.length > a.length ? b : a, "");
  const shortestWord = cleanWords.reduce((a, b) => b.length < a.length ? b : a, cleanWords[0] || "");

  const uniqueWords = new Set(cleanWords).size;
  const lexicalDensity = wordCount > 0 ? (uniqueWords / wordCount) * 100 : 0;

  return {
    characters,
    charactersNoSpaces,
    words: wordCount,
    sentences,
    paragraphs,
    lines,
    avgWordLength,
    avgSentenceLength,
    readingTime,
    speakingTime,
    longestWord,
    shortestWord,
    uniqueWords,
    lexicalDensity,
  };
}

export function TextStatistics() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeText(text), [text]);

  const copyStats = async () => {
    const statsText = `Text Statistics
================
Characters: ${stats.characters}
Characters (no spaces): ${stats.charactersNoSpaces}
Words: ${stats.words}
Sentences: ${stats.sentences}
Paragraphs: ${stats.paragraphs}
Lines: ${stats.lines}
Average Word Length: ${stats.avgWordLength.toFixed(1)} characters
Average Sentence Length: ${stats.avgSentenceLength.toFixed(1)} words
Reading Time: ${stats.readingTime} min
Speaking Time: ${stats.speakingTime} min
Unique Words: ${stats.uniqueWords}
Lexical Density: ${stats.lexicalDensity.toFixed(1)}%
Longest Word: ${stats.longestWord}
Shortest Word: ${stats.shortestWord}`;

    await navigator.clipboard.writeText(statsText);
    setCopied(true);
    toast.success("Stats copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setText("");
  };

  const loadSample = () => {
    setText(`The quick brown fox jumps over the lazy dog. This sentence contains every letter of the English alphabet.

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Writing effective content requires understanding your audience. Short sentences are easier to read. However, varying sentence length keeps readers engaged. The key is balance.`);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Label>Your Text</Label>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={loadSample}>
                    Sample
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </div>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter or paste your text here to analyze..."
                className="min-h-[200px]"
              />
            </CardContent>
          </Card>

          {/* Primary Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Characters" value={stats.characters.toLocaleString()} />
            <StatCard label="Words" value={stats.words.toLocaleString()} />
            <StatCard label="Sentences" value={stats.sentences.toLocaleString()} />
            <StatCard label="Paragraphs" value={stats.paragraphs.toLocaleString()} />
          </div>

          {/* Detailed Stats */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Character Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <StatRow label="Total Characters" value={stats.characters.toLocaleString()} />
                <StatRow label="Characters (no spaces)" value={stats.charactersNoSpaces.toLocaleString()} />
                <StatRow label="Spaces" value={(stats.characters - stats.charactersNoSpaces).toLocaleString()} />
                <StatRow label="Lines" value={stats.lines.toLocaleString()} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Word Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <StatRow label="Total Words" value={stats.words.toLocaleString()} />
                <StatRow label="Unique Words" value={stats.uniqueWords.toLocaleString()} />
                <StatRow label="Avg Word Length" value={`${stats.avgWordLength.toFixed(1)} chars`} />
                <StatRow label="Lexical Density" value={`${stats.lexicalDensity.toFixed(1)}%`} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Sentence Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <StatRow label="Total Sentences" value={stats.sentences.toLocaleString()} />
                <StatRow label="Avg Sentence Length" value={`${stats.avgSentenceLength.toFixed(1)} words`} />
                <StatRow label="Paragraphs" value={stats.paragraphs.toLocaleString()} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Time Estimates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <StatRow label="Reading Time" value={`${stats.readingTime} min`} sublabel="~200 words/min" />
                <StatRow label="Speaking Time" value={`${stats.speakingTime} min`} sublabel="~150 words/min" />
              </CardContent>
            </Card>
          </div>

          {/* Notable Words */}
          {text && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Notable Words</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyStats}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-1 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy All Stats
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Longest Word</p>
                    <p className="text-xl font-mono font-bold">{stats.longestWord || "-"}</p>
                    <p className="text-xs text-muted-foreground">{stats.longestWord.length} characters</p>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Shortest Word</p>
                    <p className="text-xl font-mono font-bold">{stats.shortestWord || "-"}</p>
                    <p className="text-xs text-muted-foreground">{stats.shortestWord.length} characters</p>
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

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4 text-center">
        <div className="text-3xl font-bold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

function StatRow({ label, value, sublabel }: { label: string; value: string; sublabel?: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-muted-foreground">{label}</span>
      <div className="text-right">
        <span className="font-medium">{value}</span>
        {sublabel && (
          <span className="text-xs text-muted-foreground block">{sublabel}</span>
        )}
      </div>
    </div>
  );
}

