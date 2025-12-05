"use client";

import { useState, useEffect } from "react";
import { Clock, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function TimestampConverter() {
  const [mode, setMode] = useState<"to-timestamp" | "from-timestamp">("to-timestamp");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [timestamp, setTimestamp] = useState(Math.floor(Date.now() / 1000).toString());
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (mode === "to-timestamp" && date) {
      const ts = Math.floor(new Date(date).getTime() / 1000);
      setResult(ts.toString());
    } else if (mode === "from-timestamp" && timestamp) {
      const ts = parseInt(timestamp);
      if (!isNaN(ts)) {
        const date = new Date(ts * 1000);
        setResult(date.toISOString());
      } else {
        setResult("Invalid timestamp");
      }
    }
  }, [mode, date, timestamp]);

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      toast.success("Copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Clock className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Timestamp Converter</h1>
            </div>
            <p className="text-muted-foreground mt-2">Convert between Unix timestamps and dates</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={mode} onValueChange={(v) => setMode(v as any)}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="to-timestamp">Date to Timestamp</TabsTrigger>
                  <TabsTrigger value="from-timestamp">Timestamp to Date</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  {mode === "to-timestamp" ? "Date Input" : "Timestamp Input"}
                </CardTitle>
                <Button variant="outline" size="sm" onClick={copyResult}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {mode === "to-timestamp" ? (
                <div>
                  <Label>Date & Time</Label>
                  <Input
                    type="datetime-local"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              ) : (
                <div>
                  <Label>Unix Timestamp (seconds)</Label>
                  <Input
                    value={timestamp}
                    onChange={(e) => setTimestamp(e.target.value)}
                    placeholder="1699123456"
                    className="mt-1"
                  />
                </div>
              )}

              {result && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    {mode === "to-timestamp" ? "Unix Timestamp" : "Date & Time"}
                  </p>
                  <p className="text-xl font-bold font-mono">{result}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
