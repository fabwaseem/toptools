"use client";

import { useState, useMemo } from "react";
import { Clock, Plus, Minus, RotateCcw, Copy } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type Operation = "add" | "subtract";

export function TimeCalculator() {
  const [startTime, setStartTime] = useState("00:00:00");
  const [operation, setOperation] = useState<Operation>("add");
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");

  const parseTime = (timeString: string): number => {
    const parts = timeString.split(":").map(Number);
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  };

  const formatTime = (totalSeconds: number): string => {
    const absSeconds = Math.abs(totalSeconds);
    const h = Math.floor(absSeconds / 3600);
    const m = Math.floor((absSeconds % 3600) / 60);
    const s = absSeconds % 60;
    const sign = totalSeconds < 0 ? "-" : "";
    return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const formatTimeReadable = (totalSeconds: number): string => {
    const absSeconds = Math.abs(totalSeconds);
    const days = Math.floor(absSeconds / 86400);
    const hours = Math.floor((absSeconds % 86400) / 3600);
    const minutes = Math.floor((absSeconds % 3600) / 60);
    const seconds = absSeconds % 60;

    const parts: string[] = [];
    if (days > 0) parts.push(`${days} day${days !== 1 ? "s" : ""}`);
    if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? "s" : ""}`);
    if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? "s" : ""}`);
    if (seconds > 0 || parts.length === 0)
      parts.push(`${seconds} second${seconds !== 1 ? "s" : ""}`);

    return parts.join(", ");
  };

  const result = useMemo(() => {
    const startSeconds = parseTime(startTime);
    const h = parseFloat(hours) || 0;
    const m = parseFloat(minutes) || 0;
    const s = parseFloat(seconds) || 0;
    const addSeconds = h * 3600 + m * 60 + s;

    if (addSeconds === 0 && !hours && !minutes && !seconds) {
      return null;
    }

    const totalSeconds =
      operation === "add" ? startSeconds + addSeconds : startSeconds - addSeconds;

    return totalSeconds;
  }, [startTime, operation, hours, minutes, seconds]);

  const setCurrentTime = () => {
    const now = new Date();
    const timeString = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
    setStartTime(timeString);
    toast.success("Set to current time");
  };

  const reset = () => {
    setStartTime("00:00:00");
    setHours("");
    setMinutes("");
    setSeconds("");
    setOperation("add");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (result === null) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Time Calculation:
Start Time: ${startTime}
${operation === "add" ? "Add" : "Subtract"}: ${hours || 0}h ${minutes || 0}m ${seconds || 0}s
Result: ${formatTime(result)}`;
    try {
      await navigator.clipboard.writeText(resultText);
      toast.success("Result copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const quickAdd = (h: number, m: number, s: number) => {
    setHours(h.toString());
    setMinutes(m.toString());
    setSeconds(s.toString());
    setOperation("add");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Clock className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Time Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Add or subtract hours, minutes, and seconds from a time
            </p>
          </div>

          {/* Main Calculator */}
          <Card>
            <CardHeader>
              <CardTitle>Calculate Time</CardTitle>
              <CardDescription>
                Enter a start time and specify how much time to add or subtract
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Start Time */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="start-time">Start Time</Label>
                  <Button
                    onClick={setCurrentTime}
                    variant="outline"
                    size="sm"
                    type="button"
                  >
                    Use Current Time
                  </Button>
                </div>
                <Input
                  id="start-time"
                  type="time"
                  step="1"
                  value={startTime}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Convert HH:MM to HH:MM:SS if needed
                    if (value.length === 5) {
                      setStartTime(value + ":00");
                    } else {
                      setStartTime(value);
                    }
                  }}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Format: HH:MM:SS (24-hour format)
                </p>
              </div>

              {/* Operation */}
              <div>
                <Label>Operation</Label>
                <div className="flex gap-2 mt-2">
                  <Button
                    onClick={() => setOperation("add")}
                    variant={operation === "add" ? "default" : "outline"}
                    className="flex-1"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </Button>
                  <Button
                    onClick={() => setOperation("subtract")}
                    variant={operation === "subtract" ? "default" : "outline"}
                    className="flex-1"
                  >
                    <Minus className="h-4 w-4 mr-2" />
                    Subtract
                  </Button>
                </div>
              </div>

              {/* Time Input */}
              <div>
                <Label>Time to {operation === "add" ? "Add" : "Subtract"}</Label>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  <div>
                    <Label htmlFor="hours" className="text-sm text-muted-foreground">
                      Hours
                    </Label>
                    <Input
                      id="hours"
                      type="number"
                      min="0"
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="minutes" className="text-sm text-muted-foreground">
                      Minutes
                    </Label>
                    <Input
                      id="minutes"
                      type="number"
                      min="0"
                      max="59"
                      value={minutes}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 59)) {
                          setMinutes(val);
                        }
                      }}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="seconds" className="text-sm text-muted-foreground">
                      Seconds
                    </Label>
                    <Input
                      id="seconds"
                      type="number"
                      min="0"
                      max="59"
                      value={seconds}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 59)) {
                          setSeconds(val);
                        }
                      }}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Presets */}
              <div>
                <Label className="mb-2 block">Quick Presets</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <Button
                    onClick={() => quickAdd(1, 0, 0)}
                    variant="outline"
                    size="sm"
                  >
                    +1 hour
                  </Button>
                  <Button
                    onClick={() => quickAdd(0, 30, 0)}
                    variant="outline"
                    size="sm"
                  >
                    +30 min
                  </Button>
                  <Button
                    onClick={() => quickAdd(0, 15, 0)}
                    variant="outline"
                    size="sm"
                  >
                    +15 min
                  </Button>
                  <Button
                    onClick={() => quickAdd(2, 0, 0)}
                    variant="outline"
                    size="sm"
                  >
                    +2 hours
                  </Button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button onClick={reset} variant="outline" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                {result !== null && (
                  <Button onClick={copyResult} variant="outline" className="flex-1">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Result
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {result !== null && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Calculation Result</CardTitle>
                <CardDescription>Your time calculation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">Start Time</p>
                      <p className="text-lg font-medium">{startTime}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {operation === "add" ? (
                        <Plus className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <Minus className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="text-lg font-medium">
                        {hours || 0}h {minutes || 0}m {seconds || 0}s
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-center">
                    <div className="h-px bg-border flex-1" />
                    <span className="px-4 text-muted-foreground">=</span>
                    <div className="h-px bg-border flex-1" />
                  </div>

                  <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">
                        Result Time
                      </p>
                      <p className="text-3xl font-bold text-primary">
                        {formatTime(result)}
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {formatTimeReadable(result)}
                      </p>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Hours</p>
                      <Badge variant="outline" className="text-lg mt-1">
                        {Math.floor(Math.abs(result) / 3600)}
                      </Badge>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Minutes</p>
                      <Badge variant="outline" className="text-lg mt-1">
                        {Math.floor((Math.abs(result) % 3600) / 60)}
                      </Badge>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Seconds</p>
                      <Badge variant="outline" className="text-lg mt-1">
                        {Math.abs(result) % 60}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Examples */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5" />
                Examples
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Add 2 hours 30 minutes:</strong> Enter start time, select
                "Add", enter 2 hours and 30 minutes
              </p>
              <p>
                <strong>Subtract 45 minutes:</strong> Enter start time, select
                "Subtract", enter 0 hours and 45 minutes
              </p>
              <p>
                <strong>Add 1 hour 15 minutes 30 seconds:</strong> Enter start time,
                select "Add", enter 1 hour, 15 minutes, and 30 seconds
              </p>
            </CardContent>
          </Card>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>How It Works</AlertTitle>
            <AlertDescription>
              This calculator adds or subtracts time from a given start time. The
              result is displayed in HH:MM:SS format and can span multiple days. Use
              the "Use Current Time" button to quickly set the start time to the
              current time.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
