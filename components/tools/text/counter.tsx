"use client";

import { useState, useMemo } from "react";
import { Type, Hash, FileText, Clock, BarChart3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
export function WordCounter() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const trimmedText = text.trim();

    // Characters
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, "").length;

    // Words
    const words = trimmedText === "" ? 0 : trimmedText.split(/\s+/).length;

    // Sentences
    const sentences =
      trimmedText === ""
        ? 0
        : (trimmedText.match(/[.!?]+/g) || []).length ||
          (trimmedText.length > 0 ? 1 : 0);

    // Paragraphs
    const paragraphs =
      trimmedText === ""
        ? 0
        : trimmedText.split(/\n\s*\n/).filter((p) => p.trim()).length ||
          (trimmedText.length > 0 ? 1 : 0);

    // Lines
    const lines = trimmedText === "" ? 0 : text.split("\n").length;

    // Reading time (average 200 words per minute)
    const readingTimeMinutes = Math.ceil(words / 200);

    // Speaking time (average 150 words per minute)
    const speakingTimeMinutes = Math.ceil(words / 150);

    // Average word length
    const avgWordLength =
      words > 0 ? (charactersNoSpaces / words).toFixed(1) : "0";

    // Longest word
    const wordsArray = trimmedText.split(/\s+/).filter(Boolean);
    const longestWord = wordsArray.reduce(
      (longest, word) => (word.length > longest.length ? word : longest),
      ""
    );

    // Word frequency
    const wordFrequency = wordsArray.reduce((acc, word) => {
      const cleanWord = word.toLowerCase().replace(/[^a-z0-9]/gi, "");
      if (cleanWord) {
        acc[cleanWord] = (acc[cleanWord] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const topWords = Object.entries(wordFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);

    return {
      characters,
      charactersNoSpaces,
      words,
      sentences,
      paragraphs,
      lines,
      readingTimeMinutes,
      speakingTimeMinutes,
      avgWordLength,
      longestWord,
      topWords,
    };
  }, [text]);

  const mainStats = [
    { label: "Characters", value: stats.characters, icon: Type },
    {
      label: "Characters (no spaces)",
      value: stats.charactersNoSpaces,
      icon: Type,
    },
    { label: "Words", value: stats.words, icon: FileText },
    { label: "Sentences", value: stats.sentences, icon: Hash },
    { label: "Paragraphs", value: stats.paragraphs, icon: FileText },
    { label: "Lines", value: stats.lines, icon: FileText },
  ];

  const timeStats = [
    {
      label: "Reading Time",
      value: `${stats.readingTimeMinutes} min`,
      icon: Clock,
    },
    {
      label: "Speaking Time",
      value: `${stats.speakingTimeMinutes} min`,
      icon: Clock,
    },
  ];

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Your Text</CardTitle>
                  <CardDescription>
                    Type or paste your text below
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Start typing or paste your text here..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="min-h-[400px] resize-none font-mono"
                  />
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {mainStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-lg bg-muted p-3 text-center"
                      >
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <div className="text-xs text-muted-foreground">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Time Estimates
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {timeStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-lg bg-muted p-3 text-center"
                      >
                        <div className="text-xl font-bold">{stat.value}</div>
                        <div className="text-xs text-muted-foreground">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Word Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Avg. Word Length
                    </span>
                    <span className="font-medium">
                      {stats.avgWordLength} chars
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Longest Word</span>
                    <span className="font-medium truncate max-w-[120px]">
                      {stats.longestWord || "-"}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {stats.topWords.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Top Words</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {stats.topWords.map(([word, count], index) => (
                        <div
                          key={word}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-muted-foreground w-4">
                              {index + 1}.
                            </span>
                            <span className="font-medium">{word}</span>
                          </span>
                          <Badge variant="secondary">{count}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
