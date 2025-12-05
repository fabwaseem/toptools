"use client";

import { useState, useEffect, useRef } from "react";
import { Timer, Play, Pause, Square, RotateCcw } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type TimerMode = "work" | "short-break" | "long-break";

export function PomodoroTimer() {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [shortBreakMinutes, setShortBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);
  const [mode, setMode] = useState<TimerMode>("work");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  useEffect(() => {
    switch (mode) {
      case "work":
        setTimeLeft(workMinutes * 60);
        break;
      case "short-break":
        setTimeLeft(shortBreakMinutes * 60);
        break;
      case "long-break":
        setTimeLeft(longBreakMinutes * 60);
        break;
    }
    setIsRunning(false);
  }, [mode, workMinutes, shortBreakMinutes, longBreakMinutes]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (mode === "work") {
      const newCount = completedPomodoros + 1;
      setCompletedPomodoros(newCount);
      toast.success(`Pomodoro ${newCount} completed!`);
      if (newCount % 4 === 0) {
        setMode("long-break");
        toast.success("Time for a long break!");
      } else {
        setMode("short-break");
        toast.success("Time for a short break!");
      }
    } else {
      setMode("work");
      toast.success("Break complete! Back to work!");
    }
  };

  const start = () => {
    setIsRunning(true);
  };

  const pause = () => {
    setIsRunning(false);
  };

  const reset = () => {
    setIsRunning(false);
    switch (mode) {
      case "work":
        setTimeLeft(workMinutes * 60);
        break;
      case "short-break":
        setTimeLeft(shortBreakMinutes * 60);
        break;
      case "long-break":
        setTimeLeft(longBreakMinutes * 60);
        break;
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const getTotalTime = (): number => {
    switch (mode) {
      case "work":
        return workMinutes * 60;
      case "short-break":
        return shortBreakMinutes * 60;
      case "long-break":
        return longBreakMinutes * 60;
    }
  };

  const progress = ((getTotalTime() - timeLeft) / getTotalTime()) * 100;

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Timer className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Pomodoro Timer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Focus timer using Pomodoro technique
            </p>
          </div>

          {/* Timer Display */}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardHeader>
              <CardTitle className="text-center">
                {mode === "work" && "Work Time"}
                {mode === "short-break" && "Short Break"}
                {mode === "long-break" && "Long Break"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="text-7xl font-mono font-bold text-primary mb-4">
                  {formatTime(timeLeft)}
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              <div className="flex justify-center gap-2">
                {!isRunning ? (
                  <Button onClick={start} size="lg">
                    <Play className="h-5 w-5 mr-2" />
                    Start
                  </Button>
                ) : (
                  <Button onClick={pause} size="lg" variant="outline">
                    <Pause className="h-5 w-5 mr-2" />
                    Pause
                  </Button>
                )}
                <Button onClick={reset} size="lg" variant="outline">
                  <RotateCcw className="h-5 w-5 mr-2" />
                  Reset
                </Button>
              </div>

              <div className="text-center">
                <Badge variant="outline" className="text-lg">
                  Completed Pomodoros: {completedPomodoros}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Mode Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Timer Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  onClick={() => setMode("work")}
                  variant={mode === "work" ? "default" : "outline"}
                  className="flex-1"
                >
                  Work
                </Button>
                <Button
                  onClick={() => setMode("short-break")}
                  variant={mode === "short-break" ? "default" : "outline"}
                  className="flex-1"
                >
                  Short Break
                </Button>
                <Button
                  onClick={() => setMode("long-break")}
                  variant={mode === "long-break" ? "default" : "outline"}
                  className="flex-1"
                >
                  Long Break
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Timer Settings</CardTitle>
              <CardDescription>Customize timer durations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="work">Work Duration (minutes)</Label>
                <Input
                  id="work"
                  type="number"
                  min="1"
                  max="60"
                  value={workMinutes}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 25;
                    setWorkMinutes(val);
                    if (mode === "work") setTimeLeft(val * 60);
                  }}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="short-break">Short Break (minutes)</Label>
                <Input
                  id="short-break"
                  type="number"
                  min="1"
                  max="30"
                  value={shortBreakMinutes}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 5;
                    setShortBreakMinutes(val);
                    if (mode === "short-break") setTimeLeft(val * 60);
                  }}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="long-break">Long Break (minutes)</Label>
                <Input
                  id="long-break"
                  type="number"
                  min="1"
                  max="60"
                  value={longBreakMinutes}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 15;
                    setLongBreakMinutes(val);
                    if (mode === "long-break") setTimeLeft(val * 60);
                  }}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Pomodoro Technique</AlertTitle>
            <AlertDescription>
              Work for 25 minutes, then take a 5-minute break. After 4 work
              sessions, take a longer 15-30 minute break. This technique helps
              maintain focus and productivity by breaking work into manageable
              intervals.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
