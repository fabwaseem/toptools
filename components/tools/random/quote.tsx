"use client";

import { useState } from "react";
import { Quote, RefreshCw, Copy, Check, Twitter, Share2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const QUOTES = {
  motivational: [
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
    },
    {
      text: "Innovation distinguishes between a leader and a follower.",
      author: "Steve Jobs",
    },
    { text: "Stay hungry, stay foolish.", author: "Steve Jobs" },
    {
      text: "Your time is limited, don't waste it living someone else's life.",
      author: "Steve Jobs",
    },
    {
      text: "The future belongs to those who believe in the beauty of their dreams.",
      author: "Eleanor Roosevelt",
    },
    {
      text: "It does not matter how slowly you go as long as you do not stop.",
      author: "Confucius",
    },
    {
      text: "Everything you've ever wanted is on the other side of fear.",
      author: "George Addair",
    },
    {
      text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
      author: "Winston Churchill",
    },
    {
      text: "Believe you can and you're halfway there.",
      author: "Theodore Roosevelt",
    },
    {
      text: "The only impossible journey is the one you never begin.",
      author: "Tony Robbins",
    },
  ],
  wisdom: [
    {
      text: "The only true wisdom is in knowing you know nothing.",
      author: "Socrates",
    },
    {
      text: "In the middle of difficulty lies opportunity.",
      author: "Albert Einstein",
    },
    {
      text: "Life is what happens when you're busy making other plans.",
      author: "John Lennon",
    },
    { text: "The unexamined life is not worth living.", author: "Socrates" },
    {
      text: "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.",
      author: "Ralph Waldo Emerson",
    },
    {
      text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
      author: "Aristotle",
    },
    {
      text: "The greatest glory in living lies not in never falling, but in rising every time we fall.",
      author: "Nelson Mandela",
    },
    {
      text: "It is during our darkest moments that we must focus to see the light.",
      author: "Aristotle",
    },
    {
      text: "Do not dwell in the past, do not dream of the future, concentrate the mind on the present moment.",
      author: "Buddha",
    },
    {
      text: "Knowing yourself is the beginning of all wisdom.",
      author: "Aristotle",
    },
  ],
  humor: [
    {
      text: "I'm not superstitious, but I am a little stitious.",
      author: "Michael Scott",
    },
    {
      text: "The road to success is dotted with many tempting parking spaces.",
      author: "Will Rogers",
    },
    {
      text: "I find television very educational. Every time someone turns it on, I go in the other room and read a book.",
      author: "Groucho Marx",
    },
    {
      text: "Behind every great man is a woman rolling her eyes.",
      author: "Jim Carrey",
    },
    {
      text: "I used to think I was indecisive. But now I'm not so sure.",
      author: "Unknown",
    },
    {
      text: "I'm writing a book. I've got the page numbers done.",
      author: "Steven Wright",
    },
    {
      text: "I haven't failed. I've just found 10,000 ways that won't work.",
      author: "Thomas Edison",
    },
    {
      text: "People say nothing is impossible, but I do nothing every day.",
      author: "A.A. Milne",
    },
    {
      text: "The best way to teach your kids about taxes is by eating 30% of their ice cream.",
      author: "Bill Murray",
    },
    {
      text: "I'm on a seafood diet. I see food and I eat it.",
      author: "Unknown",
    },
  ],
  tech: [
    { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
    {
      text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
      author: "Martin Fowler",
    },
    {
      text: "First, solve the problem. Then, write the code.",
      author: "John Johnson",
    },
    {
      text: "The best error message is the one that never shows up.",
      author: "Thomas Fuchs",
    },
    {
      text: "Code is like humor. When you have to explain it, it's bad.",
      author: "Cory House",
    },
    { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
    {
      text: "Before software can be reusable it first has to be usable.",
      author: "Ralph Johnson",
    },
    { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
    {
      text: "The computer was born to solve problems that did not exist before.",
      author: "Bill Gates",
    },
    {
      text: "Programs must be written for people to read, and only incidentally for machines to execute.",
      author: "Harold Abelson",
    },
  ],
};

type Category = keyof typeof QUOTES;

export function RandomQuote() {
  const [category, setCategory] = useState<Category>("motivational");
  const [quote, setQuote] = useState(QUOTES.motivational[0]);
  const [copied, setCopied] = useState(false);

  const getRandomQuote = () => {
    const quotes = QUOTES[category];
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setQuote(quotes[randomIndex]);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(`"${quote.text}" - ${quote.author}`);
    setCopied(true);
    toast.success("Quote copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const shareTwitter = () => {
    const text = encodeURIComponent(`"${quote.text}" - ${quote.author}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Quote",
          text: `"${quote.text}" - ${quote.author}`,
        });
      } catch {
        // User cancelled
      }
    } else {
      copy();
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Category Selection */}
          <Card>
            <CardContent className="p-4">
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as Category)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="motivational">Motivational</SelectItem>
                  <SelectItem value="wisdom">Wisdom</SelectItem>
                  <SelectItem value="humor">Humor</SelectItem>
                  <SelectItem value="tech">Tech & Programming</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Quote Display */}
          <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20">
            <CardContent className="p-8">
              <Quote className="h-12 w-12 text-amber-500/50 mb-4" />
              <blockquote className="text-2xl font-medium mb-4 leading-relaxed">
                &ldquo;{quote.text}&rdquo;
              </blockquote>
              <p className="text-lg text-muted-foreground">— {quote.author}</p>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={getRandomQuote} size="lg">
              <RefreshCw className="h-4 w-4 mr-2" />
              New Quote
            </Button>
            <Button variant="outline" onClick={copy}>
              {copied ? (
                <Check className="h-4 w-4 mr-2 text-green-500" />
              ) : (
                <Copy className="h-4 w-4 mr-2" />
              )}
              Copy
            </Button>
            <Button variant="outline" onClick={shareTwitter}>
              <Twitter className="h-4 w-4 mr-2" />
              Tweet
            </Button>
            <Button variant="outline" onClick={share}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
