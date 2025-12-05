"use client";

import { useState } from "react";
import { Search, BarChart2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface KeywordResult {
  keyword: string;
  count: number;
  density: number;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "he",
  "in",
  "is",
  "it",
  "its",
  "of",
  "on",
  "that",
  "the",
  "to",
  "was",
  "were",
  "will",
  "with",
  "the",
  "this",
  "but",
  "they",
  "have",
  "had",
  "what",
  "when",
  "where",
  "who",
  "which",
  "why",
  "how",
  "all",
  "each",
  "every",
  "both",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "no",
  "nor",
  "not",
  "only",
  "own",
  "same",
  "so",
  "than",
  "too",
  "very",
  "can",
  "just",
  "should",
  "now",
  "i",
  "me",
  "my",
  "we",
  "our",
  "you",
  "your",
  "if",
  "or",
  "because",
  "been",
  "being",
  "do",
  "does",
  "did",
  "doing",
  "would",
  "could",
  "might",
  "must",
  "shall",
  "am",
]);

export function KeywordDensity() {
  const [text, setText] = useState("");
  const [targetKeyword, setTargetKeyword] = useState("");
  const [excludeStopWords, setExcludeStopWords] = useState(true);
  const [minWordLength, setMinWordLength] = useState(3);
  const [topN, setTopN] = useState(20);
  const [results, setResults] = useState<KeywordResult[]>([]);
  const [stats, setStats] = useState<{
    totalWords: number;
    uniqueWords: number;
    targetCount: number;
    targetDensity: number;
  } | null>(null);

  const analyze = () => {
    if (!text.trim()) {
      toast.error("Enter some text to analyze");
      return;
    }

    // Extract words
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length >= minWordLength);

    const totalWords = words.length;

    // Count word frequencies
    const wordCount: Record<string, number> = {};
    for (const word of words) {
      if (excludeStopWords && STOP_WORDS.has(word)) continue;
      wordCount[word] = (wordCount[word] || 0) + 1;
    }

    // Convert to array and sort
    const keywordResults: KeywordResult[] = Object.entries(wordCount)
      .map(([keyword, count]) => ({
        keyword,
        count,
        density: (count / totalWords) * 100,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, topN);

    setResults(keywordResults);

    // Calculate target keyword stats
    let targetCount = 0;
    let targetDensity = 0;
    if (targetKeyword.trim()) {
      const targetLower = targetKeyword.toLowerCase().trim();
      const regex = new RegExp(`\\b${targetLower}\\b`, "gi");
      const matches = text.match(regex);
      targetCount = matches ? matches.length : 0;
      targetDensity = (targetCount / totalWords) * 100;
    }

    setStats({
      totalWords,
      uniqueWords: Object.keys(wordCount).length,
      targetCount,
      targetDensity,
    });

    toast.success("Analysis complete");
  };

  const getDensityColor = (density: number): string => {
    if (density >= 3) return "text-red-500";
    if (density >= 2) return "text-yellow-500";
    if (density >= 1) return "text-green-500";
    return "text-muted-foreground";
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your content here..."
                rows={8}
              />

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[200px]">
                  <Label htmlFor="target">Target Keyword (optional)</Label>
                  <Input
                    id="target"
                    value={targetKeyword}
                    onChange={(e) => setTargetKeyword(e.target.value)}
                    placeholder="e.g., SEO tools"
                    className="mt-1"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="stopwords"
                    checked={excludeStopWords}
                    onCheckedChange={setExcludeStopWords}
                  />
                  <Label htmlFor="stopwords">Exclude stop words</Label>
                </div>

                <div>
                  <Label>Min length</Label>
                  <Input
                    type="number"
                    value={minWordLength}
                    onChange={(e) =>
                      setMinWordLength(parseInt(e.target.value) || 1)
                    }
                    className="w-20 mt-1"
                    min={1}
                  />
                </div>
              </div>

              <Button onClick={analyze} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Analyze
              </Button>
            </CardContent>
          </Card>

          {/* Stats */}
          {stats && (
            <div className="grid gap-4 sm:grid-cols-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{stats.totalWords}</p>
                  <p className="text-sm text-muted-foreground">Total Words</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{stats.uniqueWords}</p>
                  <p className="text-sm text-muted-foreground">Unique Words</p>
                </CardContent>
              </Card>
              {targetKeyword && (
                <>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <p className="text-2xl font-bold">{stats.targetCount}</p>
                      <p className="text-sm text-muted-foreground">
                        Target Count
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <p
                        className={`text-2xl font-bold ${getDensityColor(
                          stats.targetDensity
                        )}`}
                      >
                        {stats.targetDensity.toFixed(2)}%
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Target Density
                      </p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          )}

          {/* Results */}
          {results.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart2 className="h-5 w-5" />
                  Top {results.length} Keywords
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-3">#</th>
                        <th className="text-left py-2 px-3">Keyword</th>
                        <th className="text-right py-2 px-3">Count</th>
                        <th className="text-right py-2 px-3">Density</th>
                        <th className="py-2 px-3">Visual</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((result, index) => (
                        <tr
                          key={result.keyword}
                          className="border-b hover:bg-muted/50"
                        >
                          <td className="py-2 px-3 text-muted-foreground">
                            {index + 1}
                          </td>
                          <td className="py-2 px-3 font-medium">
                            {result.keyword}
                          </td>
                          <td className="py-2 px-3 text-right">
                            {result.count}
                          </td>
                          <td
                            className={`py-2 px-3 text-right font-mono ${getDensityColor(
                              result.density
                            )}`}
                          >
                            {result.density.toFixed(2)}%
                          </td>
                          <td className="py-2 px-3 w-32">
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{
                                  width: `${Math.min(
                                    result.density * 20,
                                    100
                                  )}%`,
                                }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">SEO Tips</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Ideal keyword density is typically 1-2%</li>
                <li>Avoid keyword stuffing (above 3%)</li>
                <li>Use variations and synonyms of your target keyword</li>
                <li>Focus on natural, readable content</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
