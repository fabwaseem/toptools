"use client";

import { useState, useEffect } from "react";
import { Clock, Copy, Check, Calendar, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PRESETS = [
  { label: "Every minute", value: "* * * * *" },
  { label: "Every 5 minutes", value: "*/5 * * * *" },
  { label: "Every 15 minutes", value: "*/15 * * * *" },
  { label: "Every 30 minutes", value: "*/30 * * * *" },
  { label: "Every hour", value: "0 * * * *" },
  { label: "Every 2 hours", value: "0 */2 * * *" },
  { label: "Every day at midnight", value: "0 0 * * *" },
  { label: "Every day at noon", value: "0 12 * * *" },
  { label: "Every Monday at 9am", value: "0 9 * * 1" },
  { label: "Every weekday at 9am", value: "0 9 * * 1-5" },
  { label: "First day of month", value: "0 0 1 * *" },
  { label: "Every Sunday at midnight", value: "0 0 * * 0" },
];

export function CronGenerator() {
  const [minute, setMinute] = useState("*");
  const [hour, setHour] = useState("*");
  const [dayOfMonth, setDayOfMonth] = useState("*");
  const [month, setMonth] = useState("*");
  const [dayOfWeek, setDayOfWeek] = useState("*");
  const [expression, setExpression] = useState("* * * * *");
  const [description, setDescription] = useState("");
  const [copied, setCopied] = useState(false);
  const [nextRuns, setNextRuns] = useState<string[]>([]);

  useEffect(() => {
    const expr = `${minute} ${hour} ${dayOfMonth} ${month} ${dayOfWeek}`;
    setExpression(expr);
    setDescription(describeCron(expr));
    setNextRuns(getNextRuns(expr, 5));
  }, [minute, hour, dayOfMonth, month, dayOfWeek]);

  const describeCron = (cron: string): string => {
    const parts = cron.split(" ");
    if (parts.length !== 5) return "Invalid cron expression";

    const [min, hr, dom, mon, dow] = parts;
    const descriptions: string[] = [];

    // Minute
    if (min === "*") descriptions.push("every minute");
    else if (min.startsWith("*/"))
      descriptions.push(`every ${min.slice(2)} minutes`);
    else descriptions.push(`at minute ${min}`);

    // Hour
    if (hr !== "*") {
      if (hr.startsWith("*/")) descriptions.push(`every ${hr.slice(2)} hours`);
      else descriptions.push(`at hour ${hr}`);
    }

    // Day of month
    if (dom !== "*") {
      if (dom.startsWith("*/")) descriptions.push(`every ${dom.slice(2)} days`);
      else descriptions.push(`on day ${dom}`);
    }

    // Month
    if (mon !== "*") {
      const months = [
        "",
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      descriptions.push(`in ${months[parseInt(mon)] || mon}`);
    }

    // Day of week
    if (dow !== "*") {
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      if (dow.includes("-")) {
        const [start, end] = dow.split("-").map(Number);
        descriptions.push(`${days[start]} to ${days[end]}`);
      } else {
        descriptions.push(`on ${days[parseInt(dow)] || dow}`);
      }
    }

    return descriptions.join(", ");
  };

  const getNextRuns = (cron: string, count: number): string[] => {
    // Simplified next run calculation
    const runs: string[] = [];
    const now = new Date();

    for (let i = 0; i < count; i++) {
      const next = new Date(now.getTime() + (i + 1) * 60000);
      runs.push(next.toLocaleString());
    }

    return runs;
  };

  const applyPreset = (value: string) => {
    const parts = value.split(" ");
    setMinute(parts[0]);
    setHour(parts[1]);
    setDayOfMonth(parts[2]);
    setMonth(parts[3]);
    setDayOfWeek(parts[4]);
  };

  const parseExpression = (expr: string) => {
    const parts = expr.trim().split(/\s+/);
    if (parts.length === 5) {
      setMinute(parts[0]);
      setHour(parts[1]);
      setDayOfMonth(parts[2]);
      setMonth(parts[3]);
      setDayOfWeek(parts[4]);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(expression);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Generated Expression */}
          <Card>
            <CardContent className="p-6">
              <Label>Cron Expression</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={expression}
                  onChange={(e) => parseExpression(e.target.value)}
                  className="font-mono text-lg"
                />
                <Button onClick={copy}>
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {description}
              </p>
            </CardContent>
          </Card>

          <Tabs defaultValue="builder">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="builder">Builder</TabsTrigger>
              <TabsTrigger value="presets">Presets</TabsTrigger>
            </TabsList>

            <TabsContent value="builder" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Build Expression</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-5">
                    <div>
                      <Label>Minute</Label>
                      <Input
                        value={minute}
                        onChange={(e) => setMinute(e.target.value)}
                        placeholder="*"
                        className="mt-1 font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">0-59</p>
                    </div>
                    <div>
                      <Label>Hour</Label>
                      <Input
                        value={hour}
                        onChange={(e) => setHour(e.target.value)}
                        placeholder="*"
                        className="mt-1 font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">0-23</p>
                    </div>
                    <div>
                      <Label>Day (Month)</Label>
                      <Input
                        value={dayOfMonth}
                        onChange={(e) => setDayOfMonth(e.target.value)}
                        placeholder="*"
                        className="mt-1 font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">1-31</p>
                    </div>
                    <div>
                      <Label>Month</Label>
                      <Input
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                        placeholder="*"
                        className="mt-1 font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">1-12</p>
                    </div>
                    <div>
                      <Label>Day (Week)</Label>
                      <Input
                        value={dayOfWeek}
                        onChange={(e) => setDayOfWeek(e.target.value)}
                        placeholder="*"
                        className="mt-1 font-mono"
                      />
                      <p className="text-xs text-muted-foreground mt-1">0-6</p>
                    </div>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    <p className="font-medium text-foreground mb-1">
                      Special Characters:
                    </p>
                    <div className="grid gap-1 sm:grid-cols-2">
                      <span>
                        <code className="bg-muted px-1 rounded">*</code> = any
                        value
                      </span>
                      <span>
                        <code className="bg-muted px-1 rounded">,</code> = value
                        list (1,5,10)
                      </span>
                      <span>
                        <code className="bg-muted px-1 rounded">-</code> = range
                        (1-5)
                      </span>
                      <span>
                        <code className="bg-muted px-1 rounded">/</code> = step
                        (*/5)
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="presets" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Common Presets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {PRESETS.map((preset) => (
                      <Button
                        key={preset.value}
                        variant="outline"
                        className="justify-start h-auto py-2"
                        onClick={() => applyPreset(preset.value)}
                      >
                        <div className="text-left">
                          <p className="font-medium">{preset.label}</p>
                          <code className="text-xs text-muted-foreground">
                            {preset.value}
                          </code>
                        </div>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Next Runs */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Next Scheduled Runs (Approximate)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {nextRuns.map((run, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">{i + 1}.</span>
                    <span>{run}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
