"use client";

import { useState, useMemo } from "react";
import { Twitter, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";

const TWITTER_LIMIT = 280;

export function TwitterCounter() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    // Twitter counts characters differently - URLs are always 23 chars
    // For simplicity, we'll count actual characters
    const charCount = text.length;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const remaining = TWITTER_LIMIT - charCount;
    const percentage = Math.min((charCount / TWITTER_LIMIT) * 100, 100);
    const isOverLimit = charCount > TWITTER_LIMIT;

    // Count URLs (simplified)
    const urlRegex = /https?:\/\/[^\s]+/g;
    const urls = text.match(urlRegex) || [];
    const urlCount = urls.length;

    // Count hashtags
    const hashtagRegex = /#\w+/g;
    const hashtags = text.match(hashtagRegex) || [];
    const hashtagCount = hashtags.length;

    // Count mentions
    const mentionRegex = /@\w+/g;
    const mentions = text.match(mentionRegex) || [];
    const mentionCount = mentions.length;

    return {
      charCount,
      wordCount,
      remaining,
      percentage,
      isOverLimit,
      urlCount,
      hashtagCount,
      mentionCount,
      tweetsNeeded: Math.ceil(charCount / TWITTER_LIMIT),
    };
  }, [text]);

  const copyText = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setText("");
  };

  const getProgressColor = () => {
    if (stats.isOverLimit) return "bg-red-500";
    if (stats.percentage > 90) return "bg-orange-500";
    if (stats.percentage > 70) return "bg-yellow-500";
    return "bg-primary";
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Main Input */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Label>Your Tweet</Label>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copyText}
                    disabled={!text}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What's happening?"
                className={`min-h-[150px] resize-none ${
                  stats.isOverLimit
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
              />

              {/* Character Progress */}
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span
                    className={
                      stats.isOverLimit ? "text-red-500 font-medium" : ""
                    }
                  >
                    {stats.charCount} / {TWITTER_LIMIT} characters
                  </span>
                  <span
                    className={
                      stats.remaining < 0
                        ? "text-red-500"
                        : "text-muted-foreground"
                    }
                  >
                    {stats.remaining < 0
                      ? `${Math.abs(stats.remaining)} over limit`
                      : `${stats.remaining} remaining`}
                  </span>
                </div>
                <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${getProgressColor()}`}
                    style={{ width: `${Math.min(stats.percentage, 100)}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Words" value={stats.wordCount} />
            <StatCard
              label="URLs"
              value={stats.urlCount}
              sublabel="Each URL = 23 chars"
            />
            <StatCard label="Hashtags" value={stats.hashtagCount} />
            <StatCard label="Mentions" value={stats.mentionCount} />
          </div>

          {/* Thread Info */}
          {stats.tweetsNeeded > 1 && (
            <Card className="border-orange-500/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-orange-500/20 flex items-center justify-center shrink-0">
                    <span className="text-orange-500 font-bold">
                      {stats.tweetsNeeded}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">Thread Required</p>
                    <p className="text-sm text-muted-foreground">
                      Your text would need {stats.tweetsNeeded} tweets to post
                      as a thread
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Twitter Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  • Tweets are limited to 280 characters (premium users may have
                  higher limits)
                </li>
                <li>
                  • URLs are shortened to 23 characters regardless of actual
                  length
                </li>
                <li>
                  • Media attachments don&apos;t count towards character limit
                </li>
                <li>
                  • Use relevant hashtags to increase discoverability (1-2
                  recommended)
                </li>
                <li>
                  • Threads allow you to share longer content in connected
                  tweets
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sublabel,
}: {
  label: string;
  value: number;
  sublabel?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4 text-center">
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
        {sublabel && (
          <div className="text-xs text-muted-foreground mt-1">{sublabel}</div>
        )}
      </CardContent>
    </Card>
  );
}
