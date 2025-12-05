"use client";

import { useState } from "react";
import { CircleDot, RotateCw, History } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type CoinResult = "heads" | "tails" | null;

interface FlipRecord {
  result: CoinResult;
  timestamp: Date;
}

export function CoinFlip() {
  const [result, setResult] = useState<CoinResult>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [history, setHistory] = useState<FlipRecord[]>([]);

  const flipCoin = () => {
    setIsFlipping(true);

    // Animate through several results
    let flips = 0;
    const maxFlips = 10;
    const interval = setInterval(() => {
      setResult(Math.random() > 0.5 ? "heads" : "tails");
      flips++;

      if (flips >= maxFlips) {
        clearInterval(interval);
        const finalResult: CoinResult = Math.random() > 0.5 ? "heads" : "tails";
        setResult(finalResult);
        setHistory((prev) => [
          { result: finalResult, timestamp: new Date() },
          ...prev.slice(0, 19),
        ]);
        setIsFlipping(false);
      }
    }, 100);
  };

  const headsCount = history.filter((h) => h.result === "heads").length;
  const tailsCount = history.filter((h) => h.result === "tails").length;

  const clearHistory = () => {
    setHistory([]);
    setResult(null);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg space-y-6">
          {/* Coin Display */}
          <Card>
            <CardContent className="p-8">
              <div className="flex flex-col items-center">
                {/* Coin */}
                <div
                  className={cn(
                    "relative w-48 h-48 rounded-full flex items-center justify-center text-4xl font-bold transition-all duration-300",
                    isFlipping && "animate-spin",
                    result === "heads"
                      ? "bg-gradient-to-br from-amber-400 to-yellow-600 text-amber-900"
                      : result === "tails"
                        ? "bg-gradient-to-br from-slate-300 to-slate-500 text-slate-900"
                        : "bg-gradient-to-br from-gray-200 to-gray-400 text-gray-500"
                  )}
                  style={{
                    boxShadow: result
                      ? "0 8px 30px rgba(0,0,0,0.2), inset 0 2px 10px rgba(255,255,255,0.3)"
                      : "0 4px 15px rgba(0,0,0,0.1)",
                  }}
                >
                  {result ? (
                    <span className="uppercase tracking-wider">
                      {result === "heads" ? "H" : "T"}
                    </span>
                  ) : (
                    <span className="text-2xl">?</span>
                  )}
                </div>

                {/* Result Text */}
                <div className="mt-6 text-center">
                  {result && !isFlipping ? (
                    <p className="text-2xl font-bold capitalize">{result}!</p>
                  ) : isFlipping ? (
                    <p className="text-lg text-muted-foreground">Flipping...</p>
                  ) : (
                    <p className="text-lg text-muted-foreground">
                      Click flip to start
                    </p>
                  )}
                </div>

                {/* Flip Button */}
                <Button
                  onClick={flipCoin}
                  disabled={isFlipping}
                  size="lg"
                  className="mt-6 w-full max-w-xs"
                >
                  <RotateCw
                    className={cn("mr-2 h-4 w-4", isFlipping && "animate-spin")}
                  />
                  Flip Coin
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Statistics */}
          {history.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Statistics</CardTitle>
                  <Button variant="ghost" size="sm" onClick={clearHistory}>
                    Clear
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-4 rounded-lg bg-amber-500/10">
                    <p className="text-2xl font-bold text-amber-600">
                      {headsCount}
                    </p>
                    <p className="text-sm text-muted-foreground">Heads</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-2xl font-bold">{history.length}</p>
                    <p className="text-sm text-muted-foreground">Total</p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-500/10">
                    <p className="text-2xl font-bold text-slate-600 dark:text-slate-400">
                      {tailsCount}
                    </p>
                    <p className="text-sm text-muted-foreground">Tails</p>
                  </div>
                </div>

                {/* Percentage Bar */}
                <div className="mt-4">
                  <div className="h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 flex">
                    <div
                      className="bg-amber-500 transition-all"
                      style={{
                        width: `${(headsCount / history.length) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-slate-500 transition-all"
                      style={{
                        width: `${(tailsCount / history.length) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>
                      {((headsCount / history.length) * 100).toFixed(1)}% Heads
                    </span>
                    <span>
                      {((tailsCount / history.length) * 100).toFixed(1)}% Tails
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* History */}
          {history.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="h-4 w-4" />
                  Recent Flips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {history.slice(0, 20).map((flip, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                        flip.result === "heads"
                          ? "bg-amber-500/20 text-amber-600"
                          : "bg-slate-500/20 text-slate-600 dark:text-slate-400"
                      )}
                      title={flip.result || ""}
                    >
                      {flip.result === "heads" ? "H" : "T"}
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

