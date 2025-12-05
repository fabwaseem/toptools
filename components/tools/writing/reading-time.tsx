"use client";

import { useState, useMemo } from "react";
import { Clock, BookOpen, Eye, FileText } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";

export function ReadingTime() {
  const [text, setText] = useState("");
  const [wordsPerMinute, setWordsPerMinute] = useState(200);

  const stats = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const charCount = text.length;
    const charCountNoSpaces = text.replace(/\s/g, "").length;
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length;
    const paragraphs = text.split(/\n\n+/).filter((p) => p.trim()).length;

    // Reading time calculations
    const readingTimeMinutes = wordCount / wordsPerMinute;
    const speakingTimeMinutes = wordCount / 150; // Average speaking pace

    // Format time
    const formatTime = (minutes: number) => {
      if (minutes < 1) {
        const seconds = Math.round(minutes * 60);
        return `${seconds} sec`;
      } else if (minutes < 60) {
        const mins = Math.floor(minutes);
        const secs = Math.round((minutes - mins) * 60);
        return secs > 0 ? `${mins} min ${secs} sec` : `${mins} min`;
      } else {
        const hours = Math.floor(minutes / 60);
        const mins = Math.round(minutes % 60);
        return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
      }
    };

    // Average word length
    const avgWordLength =
      wordCount > 0 ? (charCountNoSpaces / wordCount).toFixed(1) : "0";

    // Average sentence length
    const avgSentenceLength =
      sentences > 0 ? (wordCount / sentences).toFixed(1) : "0";

    // Reading level estimate (simple Flesch-Kincaid approximation)
    const syllables = words.reduce((count, word) => {
      return count + countSyllables(word);
    }, 0);

    const fleschKincaid =
      wordCount > 0 && sentences > 0
        ? 0.39 * (wordCount / sentences) +
          11.8 * (syllables / wordCount) -
          15.59
        : 0;

    let readingLevel: string;
    if (fleschKincaid <= 0 || wordCount === 0) {
      readingLevel = "N/A";
    } else if (fleschKincaid < 6) {
      readingLevel = "Elementary";
    } else if (fleschKincaid < 8) {
      readingLevel = "Middle School";
    } else if (fleschKincaid < 12) {
      readingLevel = "High School";
    } else if (fleschKincaid < 16) {
      readingLevel = "College";
    } else {
      readingLevel = "Graduate";
    }

    return {
      wordCount,
      charCount,
      charCountNoSpaces,
      sentences,
      paragraphs,
      readingTime: formatTime(readingTimeMinutes),
      speakingTime: formatTime(speakingTimeMinutes),
      avgWordLength,
      avgSentenceLength,
      readingLevel,
    };
  }, [text, wordsPerMinute]);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Main Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
              <CardContent className="p-4 text-center">
                <Eye className="h-6 w-6 mx-auto text-blue-500 mb-2" />
                <p className="text-2xl font-bold">{stats.readingTime}</p>
                <p className="text-sm text-muted-foreground">Reading Time</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
              <CardContent className="p-4 text-center">
                <BookOpen className="h-6 w-6 mx-auto text-purple-500 mb-2" />
                <p className="text-2xl font-bold">{stats.speakingTime}</p>
                <p className="text-sm text-muted-foreground">Speaking Time</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 border-emerald-500/20">
              <CardContent className="p-4 text-center">
                <FileText className="h-6 w-6 mx-auto text-emerald-500 mb-2" />
                <p className="text-2xl font-bold">
                  {stats.wordCount.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Words</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
              <CardContent className="p-4 text-center">
                <Clock className="h-6 w-6 mx-auto text-orange-500 mb-2" />
                <p className="text-2xl font-bold">
                  {stats.charCount.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Characters</p>
              </CardContent>
            </Card>
          </div>

          {/* Reading Speed Slider */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Reading Speed</Label>
                  <span className="text-sm font-medium bg-primary/10 px-3 py-1 rounded">
                    {wordsPerMinute} WPM
                  </span>
                </div>
                <Slider
                  value={[wordsPerMinute]}
                  onValueChange={(v) => setWordsPerMinute(v[0])}
                  min={100}
                  max={400}
                  step={10}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Slow (100)</span>
                  <span>Average (200)</span>
                  <span>Fast (400)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Text Input */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Enter Your Text</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste or type your content here..."
                className="min-h-[300px]"
              />
            </CardContent>
          </Card>

          {/* Detailed Stats */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Detailed Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Sentences</p>
                  <p className="text-xl font-semibold">{stats.sentences}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Paragraphs</p>
                  <p className="text-xl font-semibold">{stats.paragraphs}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    Characters (no spaces)
                  </p>
                  <p className="text-xl font-semibold">
                    {stats.charCountNoSpaces.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    Avg Word Length
                  </p>
                  <p className="text-xl font-semibold">
                    {stats.avgWordLength} chars
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    Avg Sentence Length
                  </p>
                  <p className="text-xl font-semibold">
                    {stats.avgSentenceLength} words
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Reading Level</p>
                  <p className="text-xl font-semibold">{stats.readingLevel}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Helper function to count syllables
function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, "");
  if (word.length <= 3) return 1;

  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  word = word.replace(/^y/, "");

  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}
