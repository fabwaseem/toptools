"use client";

import { useState } from "react";
import { Hash, Copy, Check, RefreshCw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const HASHTAG_CATEGORIES: Record<string, string[]> = {
  general: [
    "love",
    "instagood",
    "photooftheday",
    "beautiful",
    "happy",
    "cute",
    "tbt",
    "like4like",
    "followme",
    "picoftheday",
    "follow",
    "me",
    "selfie",
    "summer",
    "art",
    "instadaily",
    "friends",
    "nature",
    "fun",
    "style",
    "smile",
    "food",
    "instalike",
    "family",
  ],
  photography: [
    "photography",
    "photo",
    "photographer",
    "photooftheday",
    "photoshoot",
    "canon",
    "nikon",
    "sony",
    "landscape",
    "portrait",
    "streetphotography",
    "naturephotography",
    "travelphotography",
    "photographylovers",
    "camera",
    "photographydaily",
    "fotografía",
    "photographyislife",
    "photographysouls",
  ],
  travel: [
    "travel",
    "traveling",
    "travelphotography",
    "travelgram",
    "travelblogger",
    "wanderlust",
    "adventure",
    "explore",
    "vacation",
    "holiday",
    "trip",
    "traveler",
    "tourism",
    "tourist",
    "travelling",
    "backpacker",
    "roadtrip",
    "traveltheworld",
    "instatravel",
    "travelholic",
    "globetrotter",
  ],
  food: [
    "food",
    "foodporn",
    "foodie",
    "yummy",
    "delicious",
    "instafood",
    "foodphotography",
    "foodstagram",
    "foodlover",
    "homemade",
    "cooking",
    "foodblogger",
    "dinner",
    "lunch",
    "breakfast",
    "chef",
    "tasty",
    "healthyfood",
    "restaurant",
    "foodgasm",
    "vegan",
    "vegetarian",
  ],
  fitness: [
    "fitness",
    "gym",
    "workout",
    "fit",
    "fitnessmotivation",
    "bodybuilding",
    "training",
    "health",
    "motivation",
    "exercise",
    "muscle",
    "fitfam",
    "healthy",
    "lifestyle",
    "fitnessmodel",
    "crossfit",
    "yoga",
    "cardio",
    "personaltrainer",
    "strength",
    "gains",
    "healthylifestyle",
  ],
  fashion: [
    "fashion",
    "style",
    "ootd",
    "fashionblogger",
    "streetstyle",
    "outfit",
    "fashionista",
    "model",
    "beauty",
    "shopping",
    "instafashion",
    "dress",
    "shoes",
    "accessories",
    "fashionstyle",
    "clothing",
    "mensfashion",
    "womensfashion",
    "lookoftheday",
    "fashionable",
    "streetwear",
  ],
  business: [
    "business",
    "entrepreneur",
    "marketing",
    "success",
    "startup",
    "money",
    "motivation",
    "entrepreneurship",
    "smallbusiness",
    "digitalmarketing",
    "branding",
    "socialmedia",
    "businessowner",
    "hustle",
    "leadership",
    "ceo",
    "investment",
    "networking",
    "growth",
    "innovation",
  ],
  tech: [
    "technology",
    "tech",
    "coding",
    "programming",
    "developer",
    "software",
    "webdevelopment",
    "javascript",
    "python",
    "ai",
    "machinelearning",
    "datascience",
    "cybersecurity",
    "startup",
    "innovation",
    "digitaltransformation",
    "cloud",
    "iot",
    "blockchain",
    "frontend",
    "backend",
    "devops",
  ],
};

export function HashtagGenerator() {
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState("general");
  const [count, setCount] = useState(15);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generateHashtags = () => {
    const categoryHashtags =
      HASHTAG_CATEGORIES[category] || HASHTAG_CATEGORIES.general;

    // Start with topic-based hashtags
    const topicTags: string[] = [];
    if (topic.trim()) {
      const words = topic.toLowerCase().split(/\s+/);
      words.forEach((word) => {
        if (word.length > 2) {
          topicTags.push(word.replace(/[^a-z0-9]/g, ""));
        }
      });
      // Add combined versions
      if (words.length > 1) {
        topicTags.push(words.join("").replace(/[^a-z0-9]/g, ""));
      }
    }

    // Shuffle category hashtags
    const shuffled = [...categoryHashtags].sort(() => Math.random() - 0.5);

    // Combine and dedupe
    const combined = [...new Set([...topicTags, ...shuffled])];
    const selected = combined.slice(0, count).map((tag) => `#${tag}`);

    setHashtags(selected);
    toast.success(`Generated ${selected.length} hashtags`);
  };

  const copyHashtags = async () => {
    const text = hashtags.join(" ");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Hashtags copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const removeHashtag = (index: number) => {
    setHashtags((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setHashtags([]);
    setTopic("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Generator Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="topic">Topic or Keywords</Label>
                  <Input
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., sunset photography, coffee shop"
                    className="mt-1"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label>Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="photography">Photography</SelectItem>
                        <SelectItem value="travel">Travel</SelectItem>
                        <SelectItem value="food">Food</SelectItem>
                        <SelectItem value="fitness">Fitness</SelectItem>
                        <SelectItem value="fashion">Fashion</SelectItem>
                        <SelectItem value="business">Business</SelectItem>
                        <SelectItem value="tech">Technology</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="count">Number of Hashtags</Label>
                    <Input
                      id="count"
                      type="number"
                      min={5}
                      max={30}
                      value={count}
                      onChange={(e) =>
                        setCount(
                          Math.max(
                            5,
                            Math.min(30, parseInt(e.target.value) || 15)
                          )
                        )
                      }
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={generateHashtags} className="flex-1">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Generate Hashtags
                  </Button>
                  <Button variant="ghost" onClick={clearAll}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Generated Hashtags */}
          {hashtags.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Generated Hashtags ({hashtags.length})
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={copyHashtags}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-1 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  {hashtags.map((tag, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="text-sm cursor-pointer hover:bg-destructive/20"
                      onClick={() => removeHashtag(index)}
                    >
                      {tag}
                      <span className="ml-1 text-muted-foreground">×</span>
                    </Badge>
                  ))}
                </div>

                {/* Copy-ready text */}
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm break-all">{hashtags.join(" ")}</p>
                </div>

                <p className="text-xs text-muted-foreground mt-4 text-center">
                  Click on a hashtag to remove it • Instagram allows up to 30
                  hashtags per post
                </p>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Hashtag Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  • Use a mix of popular and niche hashtags for better reach
                </li>
                <li>• Instagram allows up to 30 hashtags per post</li>
                <li>• Twitter recommends 1-2 hashtags per tweet</li>
                <li>
                  • Place hashtags at the end of your caption or in the first
                  comment
                </li>
                <li>• Research trending hashtags in your niche regularly</li>
                <li>• Avoid banned or spammy hashtags</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
