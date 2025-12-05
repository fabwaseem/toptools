"use client";

import { useState } from "react";
import { Dices, Copy, Check, RefreshCw, History } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function RandomNumber() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(1);
  const [allowDuplicates, setAllowDuplicates] = useState(true);
  const [results, setResults] = useState<number[]>([]);
  const [history, setHistory] = useState<number[][]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateNumbers = () => {
    if (min > max) {
      toast.error("Minimum must be less than maximum");
      return;
    }

    const range = max - min + 1;
    if (!allowDuplicates && count > range) {
      toast.error(
        `Cannot generate ${count} unique numbers in range ${min}-${max}`
      );
      return;
    }

    setIsAnimating(true);

    // Animation effect
    let animationCount = 0;
    const animationInterval = setInterval(() => {
      const tempResults: number[] = [];
      for (let i = 0; i < count; i++) {
        tempResults.push(Math.floor(Math.random() * (max - min + 1)) + min);
      }
      setResults(tempResults);
      animationCount++;
      if (animationCount >= 10) {
        clearInterval(animationInterval);

        // Generate final results
        const finalResults: number[] = [];
        if (allowDuplicates) {
          for (let i = 0; i < count; i++) {
            finalResults.push(
              Math.floor(Math.random() * (max - min + 1)) + min
            );
          }
        } else {
          const available = Array.from({ length: range }, (_, i) => min + i);
          for (let i = 0; i < count; i++) {
            const randomIndex = Math.floor(Math.random() * available.length);
            finalResults.push(available[randomIndex]);
            available.splice(randomIndex, 1);
          }
        }

        setResults(finalResults);
        setHistory((prev) => [[...finalResults], ...prev].slice(0, 10));
        setIsAnimating(false);
      }
    }, 50);
  };

  const copyResults = async () => {
    await navigator.clipboard.writeText(results.join(", "));
    setCopied(true);
    toast.success("Numbers copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Result Display */}
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                {results.length > 0 ? (
                  <div
                    className={cn(
                      "space-y-4 transition-transform",
                      isAnimating && "animate-pulse"
                    )}
                  >
                    <div className="flex flex-wrap justify-center gap-4">
                      {results.map((num, idx) => (
                        <div
                          key={idx}
                          className="text-4xl sm:text-6xl font-bold font-mono bg-gradient-to-br from-fuchsia-500 to-pink-500 bg-clip-text text-transparent"
                        >
                          {num}
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyResults}
                      disabled={isAnimating}
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 mr-1" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="text-muted-foreground py-8">
                    <Dices className="h-16 w-16 mx-auto mb-4 opacity-20" />
                    <p>Click generate to get random numbers</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Minimum</Label>
                  <Input
                    type="number"
                    value={min}
                    onChange={(e) => setMin(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Maximum</Label>
                  <Input
                    type="number"
                    value={max}
                    onChange={(e) => setMax(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Count</Label>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={count}
                    onChange={(e) =>
                      setCount(
                        Math.max(
                          1,
                          Math.min(100, parseInt(e.target.value) || 1)
                        )
                      )
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="duplicates" className="cursor-pointer">
                    Allow Duplicates
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    When off, each number will be unique
                  </p>
                </div>
                <Switch
                  id="duplicates"
                  checked={allowDuplicates}
                  onCheckedChange={setAllowDuplicates}
                />
              </div>

              <Button
                onClick={generateNumbers}
                size="lg"
                className="w-full"
                disabled={isAnimating}
              >
                <RefreshCw
                  className={cn("mr-2 h-4 w-4", isAnimating && "animate-spin")}
                />
                Generate
              </Button>
            </CardContent>
          </Card>

          {/* History */}
          {history.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="h-4 w-4" />
                  History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {history.map((nums, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded bg-muted/50 text-sm"
                    >
                      <span className="text-muted-foreground w-8">
                        #{idx + 1}
                      </span>
                      <span className="font-mono flex-1 text-center">
                        {nums.join(", ")}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={async () => {
                          await navigator.clipboard.writeText(nums.join(", "));
                          toast.success("Copied");
                        }}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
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
