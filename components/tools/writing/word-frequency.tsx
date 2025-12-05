"use client";

import { useState, useMemo } from "react";
import { BarChart3, Copy, Check, Trash2, Download } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
  "has", "he", "in", "is", "it", "its", "of", "on", "that", "the",
  "to", "was", "were", "will", "with", "the", "this", "but", "they",
  "have", "had", "what", "when", "where", "who", "which", "why", "how",
  "all", "each", "every", "both", "few", "more", "most", "other", "some",
  "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too",
  "very", "just", "or", "because", "been", "being", "do", "does", "did",
  "done", "can", "could", "would", "should", "may", "might", "must",
  "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you",
  "your", "yours", "yourself", "yourselves", "him", "his", "himself",
  "she", "her", "hers", "herself", "them", "their", "theirs", "themselves",
]);

interface WordFrequency {
  word: string;
  count: number;
  percentage: number;
}

export function WordFrequency() {
  const [text, setText] = useState("");
  const [excludeStopWords, setExcludeStopWords] = useState(true);
  const [minWordLength, setMinWordLength] = useState(2);
  const [copied, setCopied] = useState(false);

  const { frequencies, totalWords, uniqueWords } = useMemo(() => {
    if (!text.trim()) {
      return { frequencies: [], totalWords: 0, uniqueWords: 0 };
    }

    // Extract words
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((word) => word.length >= minWordLength);

    // Filter stop words if enabled
    const filteredWords = excludeStopWords
      ? words.filter((word) => !STOP_WORDS.has(word))
      : words;

    // Count frequencies
    const counts: Record<string, number> = {};
    filteredWords.forEach((word) => {
      counts[word] = (counts[word] || 0) + 1;
    });

    const total = filteredWords.length;
    const freqs: WordFrequency[] = Object.entries(counts)
      .map(([word, count]) => ({
        word,
        count,
        percentage: (count / total) * 100,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      frequencies: freqs,
      totalWords: total,
      uniqueWords: freqs.length,
    };
  }, [text, excludeStopWords, minWordLength]);

  const copyResults = async () => {
    const results = frequencies
      .slice(0, 50)
      .map((f) => `${f.word}: ${f.count} (${f.percentage.toFixed(1)}%)`)
      .join("\n");
    await navigator.clipboard.writeText(results);
    setCopied(true);
    toast.success("Results copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCSV = () => {
    const csv = [
      "Word,Count,Percentage",
      ...frequencies.map((f) => `"${f.word}",${f.count},${f.percentage.toFixed(2)}`),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "word-frequency.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV downloaded");
  };

  const clear = () => {
    setText("");
  };

  const maxCount = frequencies[0]?.count || 1;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-6 items-center">
                <div className="flex items-center gap-2">
                  <Switch
                    id="stopwords"
                    checked={excludeStopWords}
                    onCheckedChange={setExcludeStopWords}
                  />
                  <Label htmlFor="stopwords" className="font-normal cursor-pointer">
                    Exclude common words
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="minLength">Min word length:</Label>
                  <input
                    id="minLength"
                    type="number"
                    min={1}
                    max={10}
                    value={minWordLength}
                    onChange={(e) => setMinWordLength(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 px-2 py-1 border rounded text-center"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Input */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Input Text</Label>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste or type your text here to analyze word frequency..."
                  className="min-h-[400px]"
                />
              </CardContent>
            </Card>

            {/* Results */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Word Frequency</CardTitle>
                  {frequencies.length > 0 && (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={copyResults}>
                        {copied ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={downloadCSV}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {/* Stats */}
                {frequencies.length > 0 && (
                  <div className="flex gap-4 mb-4">
                    <Badge variant="secondary">
                      {totalWords} total words
                    </Badge>
                    <Badge variant="secondary">
                      {uniqueWords} unique words
                    </Badge>
                  </div>
                )}

                {/* Frequency List */}
                <div className="max-h-[350px] overflow-y-auto space-y-2">
                  {frequencies.length > 0 ? (
                    frequencies.slice(0, 50).map((freq, index) => (
                      <div key={freq.word} className="flex items-center gap-3">
                        <span className="w-6 text-sm text-muted-foreground text-right">
                          {index + 1}.
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-sm">{freq.word}</span>
                            <span className="text-sm text-muted-foreground">
                              {freq.count} ({freq.percentage.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${(freq.count / maxCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      Enter text to see word frequency analysis
                    </p>
                  )}
                </div>

                {frequencies.length > 50 && (
                  <p className="text-xs text-muted-foreground mt-4 text-center">
                    Showing top 50 of {frequencies.length} unique words
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

