"use client";

import { useState } from "react";
import { Quote, RefreshCw, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const quotes: Record<string, Array<{ text: string; author: string }>> = {
  motivation: [
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
    },
    {
      text: "Innovation distinguishes between a leader and a follower.",
      author: "Steve Jobs",
    },
    {
      text: "Life is what happens to you while you're busy making other plans.",
      author: "John Lennon",
    },
    {
      text: "The future belongs to those who believe in the beauty of their dreams.",
      author: "Eleanor Roosevelt",
    },
    {
      text: "It is during our darkest moments that we must focus to see the light.",
      author: "Aristotle",
    },
  ],
  success: [
    {
      text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
      author: "Winston Churchill",
    },
    {
      text: "The way to get started is to quit talking and begin doing.",
      author: "Walt Disney",
    },
    {
      text: "Don't be afraid to give up the good to go for the great.",
      author: "John D. Rockefeller",
    },
    {
      text: "Innovation distinguishes between a leader and a follower.",
      author: "Steve Jobs",
    },
    {
      text: "The successful warrior is the average man with laser-like focus.",
      author: "Bruce Lee",
    },
  ],
  wisdom: [
    {
      text: "The only true wisdom is in knowing you know nothing.",
      author: "Socrates",
    },
    {
      text: "It is not that I'm so smart, it's just that I stay with problems longer.",
      author: "Albert Einstein",
    },
    {
      text: "Wisdom is not a product of schooling but of the lifelong attempt to acquire it.",
      author: "Albert Einstein",
    },
    {
      text: "The fool doth think he is wise, but the wise man knows himself to be a fool.",
      author: "William Shakespeare",
    },
    { text: "Knowledge speaks, but wisdom listens.", author: "Jimi Hendrix" },
  ],
  life: [
    {
      text: "Life is what happens to you while you're busy making other plans.",
      author: "John Lennon",
    },
    { text: "The purpose of our lives is to be happy.", author: "Dalai Lama" },
    { text: "Get busy living or get busy dying.", author: "Stephen King" },
    {
      text: "You only live once, but if you do it right, once is enough.",
      author: "Mae West",
    },
    {
      text: "In the end, it's not the years in your life that count. It's the life in your years.",
      author: "Abraham Lincoln",
    },
  ],
};

export function QuoteGenerator() {
  const [category, setCategory] = useState("motivation");
  const [currentQuote, setCurrentQuote] = useState<{
    text: string;
    author: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const generateQuote = () => {
    const categoryQuotes = quotes[category] || quotes.motivation;
    const randomQuote =
      categoryQuotes[Math.floor(Math.random() * categoryQuotes.length)];
    setCurrentQuote(randomQuote);
    setCopied(false);
  };

  const copyQuote = async () => {
    if (!currentQuote) return;
    const text = `"${currentQuote.text}" - ${currentQuote.author}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Quote copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Quote className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Quote Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate inspirational quotes
            </p>
          </div>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Category</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="motivation">Motivation</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="wisdom">Wisdom</SelectItem>
                  <SelectItem value="life">Life</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Quote Display */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Quote</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyQuote}
                  disabled={!currentQuote}
                >
                  {copied ? (
                    <Check className="h-4 w-4 mr-2" />
                  ) : (
                    <Copy className="h-4 w-4 mr-2" />
                  )}
                  Copy
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {currentQuote ? (
                <div className="space-y-4">
                  <div className="text-2xl font-medium italic text-center">
                    "{currentQuote.text}"
                  </div>
                  <div className="text-center">
                    <Badge variant="outline">— {currentQuote.author}</Badge>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  Click "Generate Quote" to get started
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action */}
          <Card>
            <CardContent className="pt-6">
              <Button onClick={generateQuote} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate Quote
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
