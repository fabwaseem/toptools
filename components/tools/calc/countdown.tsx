"use client";

import { useState, useEffect, useRef } from "react";
import { Clock, Play, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function formatTimeDisplay(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
}

export function Countdown() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Create audio element for alarm
  useEffect(() => {
    audioRef.current = new Audio("/alarm.mp3");
    audioRef.current.loop = true;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsFinished(true);
            if (soundEnabled && audioRef.current) {
              audioRef.current.play().catch(() => {});
            }
            toast.success("Timer finished!", { duration: 5000 });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, soundEnabled]);

  const startTimer = () => {
    if (!isRunning && timeLeft === 0) {
      const total = hours * 3600 + minutes * 60 + seconds;
      if (total <= 0) {
        toast.error("Please set a time greater than 0");
        return;
      }
      setTimeLeft(total);
    }
    setIsFinished(false);
    setIsRunning(true);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(0);
    setIsFinished(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    toast.success("Timer reset");
  };

  const stopAlarm = () => {
    setIsFinished(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const presetTimes = [
    { label: "1 min", h: 0, m: 1, s: 0 },
    { label: "5 min", h: 0, m: 5, s: 0 },
    { label: "10 min", h: 0, m: 10, s: 0 },
    { label: "15 min", h: 0, m: 15, s: 0 },
    { label: "30 min", h: 0, m: 30, s: 0 },
    { label: "1 hour", h: 1, m: 0, s: 0 },
  ];

  const progress =
    timeLeft > 0
      ? (timeLeft / (hours * 3600 + minutes * 60 + seconds)) * 100
      : 0;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Main Display */}
          <Card className={isFinished ? "border-red-500 animate-pulse" : ""}>
            <CardContent className="p-8">
              <div className="text-center">
                {/* Timer Display */}
                <div
                  className={`font-mono text-6xl md:text-8xl font-bold tracking-wider mb-8 ${
                    isFinished
                      ? "text-red-500"
                      : timeLeft < 10 && timeLeft > 0
                      ? "text-orange-500"
                      : ""
                  }`}
                >
                  {formatTimeDisplay(timeLeft)}
                </div>

                {/* Progress Bar */}
                {timeLeft > 0 && (
                  <div className="h-2 bg-muted rounded-full mb-8 overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-1000"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}

                {/* Controls */}
                <div className="flex justify-center gap-4 mb-8">
                  {!isRunning ? (
                    <Button size="lg" onClick={startTimer} className="w-32">
                      <Play className="h-5 w-5 mr-2" />
                      {timeLeft > 0 ? "Resume" : "Start"}
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      variant="destructive"
                      onClick={pauseTimer}
                      className="w-32"
                    >
                      <Pause className="h-5 w-5 mr-2" />
                      Pause
                    </Button>
                  )}
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={resetTimer}
                    disabled={timeLeft === 0 && !isFinished}
                    className="w-32"
                  >
                    <RotateCcw className="h-5 w-5 mr-2" />
                    Reset
                  </Button>
                  <Button
                    size="lg"
                    variant="ghost"
                    onClick={() => setSoundEnabled(!soundEnabled)}
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-5 w-5" />
                    ) : (
                      <VolumeX className="h-5 w-5" />
                    )}
                  </Button>
                </div>

                {/* Stop Alarm Button */}
                {isFinished && (
                  <Button
                    size="lg"
                    variant="destructive"
                    onClick={stopAlarm}
                    className="animate-bounce"
                  >
                    Stop Alarm
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Time Input */}
          {!isRunning && timeLeft === 0 && (
            <Card>
              <CardContent className="p-6">
                <Label className="block mb-4 text-center">
                  Set Timer Duration
                </Label>
                <div className="flex justify-center gap-4 mb-6">
                  <div className="text-center">
                    <Input
                      type="number"
                      min={0}
                      max={23}
                      value={hours}
                      onChange={(e) =>
                        setHours(Math.max(0, parseInt(e.target.value) || 0))
                      }
                      className="w-20 text-center text-2xl font-mono"
                    />
                    <span className="text-sm text-muted-foreground">Hours</span>
                  </div>
                  <span className="text-3xl font-bold self-start mt-2">:</span>
                  <div className="text-center">
                    <Input
                      type="number"
                      min={0}
                      max={59}
                      value={minutes}
                      onChange={(e) =>
                        setMinutes(
                          Math.max(
                            0,
                            Math.min(59, parseInt(e.target.value) || 0)
                          )
                        )
                      }
                      className="w-20 text-center text-2xl font-mono"
                    />
                    <span className="text-sm text-muted-foreground">
                      Minutes
                    </span>
                  </div>
                  <span className="text-3xl font-bold self-start mt-2">:</span>
                  <div className="text-center">
                    <Input
                      type="number"
                      min={0}
                      max={59}
                      value={seconds}
                      onChange={(e) =>
                        setSeconds(
                          Math.max(
                            0,
                            Math.min(59, parseInt(e.target.value) || 0)
                          )
                        )
                      }
                      className="w-20 text-center text-2xl font-mono"
                    />
                    <span className="text-sm text-muted-foreground">
                      Seconds
                    </span>
                  </div>
                </div>

                {/* Presets */}
                <div className="flex flex-wrap justify-center gap-2">
                  {presetTimes.map((preset) => (
                    <Button
                      key={preset.label}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setHours(preset.h);
                        setMinutes(preset.m);
                        setSeconds(preset.s);
                      }}
                    >
                      {preset.label}
                    </Button>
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
