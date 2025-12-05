"use client";

import { useState, useEffect, useRef } from "react";
import { Timer, Play, Pause, Square, RotateCcw } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Stopwatch() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime((prev) => prev + 10);
      }, 10);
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

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${milliseconds.toString().padStart(2, "0")}`;
  };

  const start = () => setIsRunning(true);
  const pause = () => setIsRunning(false);
  const reset = () => {
    setTime(0);
    setIsRunning(false);
    setLaps([]);
  };
  const lap = () => {
    setLaps([...laps, time]);
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Timer className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Stopwatch</h1>
            </div>
            <p className="text-muted-foreground mt-2">Precision stopwatch with lap timing</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-center text-6xl font-mono">{formatTime(time)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2 justify-center">
                {!isRunning ? (
                  <Button onClick={start} size="lg">
                    <Play className="h-4 w-4 mr-2" />
                    Start
                  </Button>
                ) : (
                  <Button onClick={pause} variant="secondary" size="lg">
                    <Pause className="h-4 w-4 mr-2" />
                    Pause
                  </Button>
                )}
                <Button onClick={lap} variant="outline" size="lg" disabled={!isRunning && time === 0}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Lap
                </Button>
                <Button onClick={reset} variant="destructive" size="lg">
                  <Square className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          {laps.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Laps</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {laps.map((lapTime, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded border">
                      <span className="font-medium">Lap {index + 1}</span>
                      <Badge variant="outline" className="font-mono">{formatTime(lapTime)}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
