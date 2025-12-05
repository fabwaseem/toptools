"use client";

import { useState, useEffect, useRef } from "react";
import { Timer, Play, Pause, RotateCcw, Flag } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Lap {
  number: number;
  time: number;
  split: number;
}

function formatTime(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = Math.floor((ms % 1000) / 10);

  if (hours > 0) {
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${milliseconds
      .toString()
      .padStart(2, "0")}`;
  }
  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}.${milliseconds.toString().padStart(2, "0")}`;
}

export function Stopwatch() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastLapTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - time;
      intervalRef.current = setInterval(() => {
        setTime(Date.now() - startTimeRef.current);
      }, 10);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const handleStartStop = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
    lastLapTimeRef.current = 0;
    toast.success("Stopwatch reset");
  };

  const handleLap = () => {
    const currentTime = time;
    const lapTime = currentTime - lastLapTimeRef.current;
    lastLapTimeRef.current = currentTime;

    setLaps((prev) => [
      { number: prev.length + 1, time: currentTime, split: lapTime },
      ...prev,
    ]);
    toast.success(`Lap ${laps.length + 1} recorded`);
  };

  const getBestWorstLap = () => {
    if (laps.length < 2) return { best: null, worst: null };

    const splits = laps.map((l) => l.split);
    const bestSplit = Math.min(...splits);
    const worstSplit = Math.max(...splits);

    return {
      best: laps.find((l) => l.split === bestSplit)?.number,
      worst: laps.find((l) => l.split === worstSplit)?.number,
    };
  };

  const { best, worst } = getBestWorstLap();

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Main Display */}
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <div className="font-mono text-6xl md:text-8xl font-bold tracking-wider mb-8">
                  {formatTime(time)}
                </div>

                <div className="flex justify-center gap-4">
                  <Button
                    size="lg"
                    variant={isRunning ? "destructive" : "default"}
                    onClick={handleStartStop}
                    className="w-32"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-5 w-5 mr-2" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Start
                      </>
                    )}
                  </Button>

                  {isRunning ? (
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={handleLap}
                      className="w-32"
                    >
                      <Flag className="h-5 w-5 mr-2" />
                      Lap
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={handleReset}
                      disabled={time === 0}
                      className="w-32"
                    >
                      <RotateCcw className="h-5 w-5 mr-2" />
                      Reset
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Laps */}
          {laps.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Laps ({laps.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-[400px] overflow-y-auto">
                  <table className="w-full">
                    <thead className="text-sm text-muted-foreground border-b sticky top-0 bg-background">
                      <tr>
                        <th className="text-left py-2 font-medium">Lap</th>
                        <th className="text-right py-2 font-medium">Split</th>
                        <th className="text-right py-2 font-medium">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {laps.map((lap) => (
                        <tr
                          key={lap.number}
                          className={`border-b last:border-0 ${
                            lap.number === best
                              ? "text-green-600 dark:text-green-400"
                              : lap.number === worst
                              ? "text-red-600 dark:text-red-400"
                              : ""
                          }`}
                        >
                          <td className="py-3">
                            <span className="font-medium">
                              {lap.number === best && "🏆 "}
                              {lap.number === worst && "🐢 "}
                              Lap {lap.number}
                            </span>
                          </td>
                          <td className="py-3 text-right font-mono">
                            +{formatTime(lap.split)}
                          </td>
                          <td className="py-3 text-right font-mono">
                            {formatTime(lap.time)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
