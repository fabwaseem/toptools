"use client";

import { useState, useMemo } from "react";
import { Timer, Copy, Check } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function CronExpressionParser() {
  const [cronExpression, setCronExpression] = useState("0 0 * * *");
  const [copied, setCopied] = useState(false);

  const parseCron = useMemo(() => {
    const parts = cronExpression.trim().split(/\s+/);
    if (parts.length !== 5) {
      return { error: "Cron expression must have 5 parts (minute hour day month weekday)" };
    }

    const [minute, hour, day, month, weekday] = parts;

    const parseField = (field: string, min: number, max: number, name: string): string[] => {
      if (field === "*") {
        return Array.from({ length: max - min + 1 }, (_, i) => String(i + min));
      }
      if (field.includes(",")) {
        return field.split(",").map((v) => v.trim());
      }
      if (field.includes("-")) {
        const [start, end] = field.split("-").map((v) => parseInt(v.trim()));
        return Array.from({ length: end - start + 1 }, (_, i) => String(start + i));
      }
      if (field.includes("/")) {
        const [base, step] = field.split("/");
        const start = base === "*" ? min : parseInt(base);
        const stepNum = parseInt(step);
        const result: string[] = [];
        for (let i = start; i <= max; i += stepNum) {
          result.push(String(i));
        }
        return result;
      }
      return [field];
    };

    try {
      const minutes = parseField(minute, 0, 59, "minute");
      const hours = parseField(hour, 0, 23, "hour");
      const days = parseField(day, 1, 31, "day");
      const months = parseField(month, 1, 12, "month");
      const weekdays = parseField(weekday, 0, 6, "weekday");

      return {
        minute: minutes,
        hour: hours,
        day: days,
        month: months,
        weekday: weekdays,
        description: generateDescription(minute, hour, day, month, weekday),
      };
    } catch (error: any) {
      return { error: error.message };
    }
  }, [cronExpression]);

  const generateDescription = (
    minute: string,
    hour: string,
    day: string,
    month: string,
    weekday: string
  ): string => {
    const descriptions: string[] = [];

    if (minute !== "*") descriptions.push(`at minute ${minute}`);
    if (hour !== "*") descriptions.push(`at hour ${hour}`);
    if (day !== "*") descriptions.push(`on day ${day}`);
    if (month !== "*") descriptions.push(`in month ${month}`);
    if (weekday !== "*") descriptions.push(`on weekday ${weekday}`);

    return descriptions.length > 0 ? descriptions.join(", ") : "Every minute";
  };

  const copyExpression = async () => {
    try {
      await navigator.clipboard.writeText(cronExpression);
      setCopied(true);
      toast.success("Copied to clipboard");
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
              <Timer className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Cron Expression Parser
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Parse and generate cron expressions
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Cron Expression</CardTitle>
              <CardDescription>
                Enter a cron expression (minute hour day month weekday)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={cronExpression}
                  onChange={(e) => setCronExpression(e.target.value)}
                  placeholder="0 0 * * *"
                  className="font-mono"
                />
                <Button onClick={copyExpression} variant="outline">
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* Quick Examples */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { expr: "0 0 * * *", label: "Daily" },
                  { expr: "0 0 * * 0", label: "Weekly" },
                  { expr: "0 0 1 * *", label: "Monthly" },
                  { expr: "*/5 * * * *", label: "Every 5 min" },
                ].map((example) => (
                  <Button
                    key={example.expr}
                    onClick={() => setCronExpression(example.expr)}
                    variant="outline"
                    size="sm"
                  >
                    {example.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Parsed Result */}
          {parseCron.error ? (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{parseCron.error}</AlertDescription>
            </Alert>
          ) : (
            parseCron.minute && (
              <Card>
                <CardHeader>
                  <CardTitle>Parsed Expression</CardTitle>
                  <CardDescription>{parseCron.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Minute (0-59)</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {parseCron.minute.slice(0, 20).map((m, i) => (
                        <Badge key={i} variant="outline">
                          {m}
                        </Badge>
                      ))}
                      {parseCron.minute.length > 20 && (
                        <Badge variant="outline">+{parseCron.minute.length - 20} more</Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Hour (0-23)</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {parseCron.hour.slice(0, 20).map((h, i) => (
                        <Badge key={i} variant="outline">
                          {h}
                        </Badge>
                      ))}
                      {parseCron.hour.length > 20 && (
                        <Badge variant="outline">+{parseCron.hour.length - 20} more</Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Day (1-31)</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {parseCron.day.slice(0, 20).map((d, i) => (
                        <Badge key={i} variant="outline">
                          {d}
                        </Badge>
                      ))}
                      {parseCron.day.length > 20 && (
                        <Badge variant="outline">+{parseCron.day.length - 20} more</Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Month (1-12)</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {parseCron.month.map((m, i) => (
                        <Badge key={i} variant="outline">
                          {m}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Weekday (0-6, 0=Sunday)</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {parseCron.weekday.map((w, i) => (
                        <Badge key={i} variant="outline">
                          {w}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Cron Expression Format</AlertTitle>
            <AlertDescription>
              Format: minute hour day month weekday
              <br />
              * = any value, , = list, - = range, / = step
              <br />
              Example: "0 0 * * *" runs daily at midnight
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
