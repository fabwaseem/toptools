"use client";

import { useState, useEffect } from "react";
import { Clock, Copy, Check, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function TimestampConverter() {
  const [timestamp, setTimestamp] = useState("");
  const [dateString, setDateString] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [copied, setCopied] = useState<string | null>(null);

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Convert timestamp to date
  const timestampToDate = (ts: string) => {
    const num = parseInt(ts);
    if (isNaN(num)) return null;

    // Handle both seconds and milliseconds
    const timestamp = ts.length > 10 ? num : num * 1000;
    return new Date(timestamp);
  };

  // Convert date string to timestamp
  const dateToTimestamp = (date: string) => {
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    return d;
  };

  const convertedDate = timestamp ? timestampToDate(timestamp) : null;
  const convertedTimestamp = dateString ? dateToTimestamp(dateString) : null;

  const copyToClipboard = async (text: string, type: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(null), 2000);
  };

  const setNow = (type: "timestamp" | "date") => {
    const now = new Date();
    if (type === "timestamp") {
      setTimestamp(Math.floor(now.getTime() / 1000).toString());
    } else {
      setDateString(now.toISOString().slice(0, 16));
    }
  };

  const formatDate = (date: Date) => ({
    utc: date.toUTCString(),
    iso: date.toISOString(),
    local: date.toLocaleString(),
    localDate: date.toLocaleDateString(),
    localTime: date.toLocaleTimeString(),
    relative: getRelativeTime(date),
  });

  const getRelativeTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(Math.abs(diff) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    const prefix = diff > 0 ? "" : "in ";
    const suffix = diff > 0 ? " ago" : "";

    if (years > 0)
      return `${prefix}${years} year${years > 1 ? "s" : ""}${suffix}`;
    if (months > 0)
      return `${prefix}${months} month${months > 1 ? "s" : ""}${suffix}`;
    if (days > 0) return `${prefix}${days} day${days > 1 ? "s" : ""}${suffix}`;
    if (hours > 0)
      return `${prefix}${hours} hour${hours > 1 ? "s" : ""}${suffix}`;
    if (minutes > 0)
      return `${prefix}${minutes} minute${minutes > 1 ? "s" : ""}${suffix}`;
    return `${prefix}${seconds} second${seconds !== 1 ? "s" : ""}${suffix}`;
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Current Time */}
          <Card className="border-primary/20">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Current Unix Timestamp
                </p>
                <div className="flex items-center justify-center gap-3">
                  <p className="text-3xl font-mono font-bold">
                    {Math.floor(currentTime.getTime() / 1000)}
                  </p>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      copyToClipboard(
                        Math.floor(currentTime.getTime() / 1000).toString(),
                        "current"
                      )
                    }
                  >
                    {copied === "current" ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {currentTime.toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Converter */}
          <Tabs defaultValue="to-date">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="to-date">Timestamp → Date</TabsTrigger>
              <TabsTrigger value="to-timestamp">Date → Timestamp</TabsTrigger>
            </TabsList>

            <TabsContent value="to-date">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Unix Timestamp</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setNow("timestamp")}
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Now
                      </Button>
                    </div>
                    <Input
                      type="number"
                      value={timestamp}
                      onChange={(e) => setTimestamp(e.target.value)}
                      placeholder="e.g., 1699999999"
                      className="font-mono"
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter seconds (10 digits) or milliseconds (13 digits)
                    </p>
                  </div>

                  {convertedDate && (
                    <div className="space-y-3 pt-4 border-t">
                      {Object.entries(formatDate(convertedDate)).map(
                        ([key, value]) => (
                          <div
                            key={key}
                            className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                          >
                            <div>
                              <p className="text-xs text-muted-foreground capitalize">
                                {key.replace(/([A-Z])/g, " $1").trim()}
                              </p>
                              <p className="font-mono text-sm">{value}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => copyToClipboard(value, key)}
                            >
                              {copied === key ? (
                                <Check className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="to-timestamp">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Date & Time</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setNow("date")}
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Now
                      </Button>
                    </div>
                    <Input
                      type="datetime-local"
                      value={dateString}
                      onChange={(e) => setDateString(e.target.value)}
                      className="font-mono"
                    />
                  </div>

                  {convertedTimestamp && (
                    <div className="space-y-3 pt-4 border-t">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Unix Timestamp (seconds)
                          </p>
                          <p className="font-mono text-lg font-semibold">
                            {Math.floor(convertedTimestamp.getTime() / 1000)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            copyToClipboard(
                              Math.floor(
                                convertedTimestamp.getTime() / 1000
                              ).toString(),
                              "seconds"
                            )
                          }
                        >
                          {copied === "seconds" ? (
                            <Check className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Unix Timestamp (milliseconds)
                          </p>
                          <p className="font-mono text-lg font-semibold">
                            {convertedTimestamp.getTime()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            copyToClipboard(
                              convertedTimestamp.getTime().toString(),
                              "milliseconds"
                            )
                          }
                        >
                          {copied === "milliseconds" ? (
                            <Check className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            ISO 8601
                          </p>
                          <p className="font-mono text-sm">
                            {convertedTimestamp.toISOString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            copyToClipboard(
                              convertedTimestamp.toISOString(),
                              "iso"
                            )
                          }
                        >
                          {copied === "iso" ? (
                            <Check className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">About Unix Timestamps</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>
                A Unix timestamp is the number of seconds that have elapsed
                since January 1, 1970 (midnight UTC/GMT), not counting leap
                seconds. This point in time is known as the "Unix epoch".
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium text-foreground">
                    Seconds (10 digits)
                  </p>
                  <p className="text-xs">e.g., 1699999999</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium text-foreground">
                    Milliseconds (13 digits)
                  </p>
                  <p className="text-xs">e.g., 1699999999000</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
