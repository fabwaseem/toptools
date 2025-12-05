"use client";

import { useState, useMemo } from "react";
import { FileText } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export function WordCounter() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, "").length;
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length || (text.trim() ? 1 : 0);
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
    const lines = text.split(/\n/).length;

    return {
      words: words.length,
      characters,
      charactersNoSpaces,
      paragraphs,
      sentences,
      lines,
    };
  }, [text]);

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <FileText className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Word Counter</h1>
            </div>
            <p className="text-muted-foreground mt-2">Count words, characters, and more</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Text</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter your text here..."
                className="min-h-[300px]"
              />
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Words</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.words}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Characters</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.characters}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Characters (no spaces)</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.charactersNoSpaces}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Paragraphs</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.paragraphs}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Sentences</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.sentences}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Lines</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{stats.lines}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
