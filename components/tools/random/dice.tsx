"use client";

import { useState } from "react";
import { Dices, RotateCw, History, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface DiceResult {
  type: string;
  values: number[];
  total: number;
  timestamp: Date;
}

const DICE_TYPES = [
  { sides: 4, label: "D4", color: "from-red-500 to-rose-500" },
  { sides: 6, label: "D6", color: "from-orange-500 to-amber-500" },
  { sides: 8, label: "D8", color: "from-yellow-500 to-lime-500" },
  { sides: 10, label: "D10", color: "from-green-500 to-emerald-500" },
  { sides: 12, label: "D12", color: "from-teal-500 to-cyan-500" },
  { sides: 20, label: "D20", color: "from-blue-500 to-indigo-500" },
  { sides: 100, label: "D100", color: "from-violet-500 to-purple-500" },
];

export function DiceRoller() {
  const [selectedDice, setSelectedDice] = useState(DICE_TYPES[1]); // D6 default
  const [diceCount, setDiceCount] = useState(1);
  const [results, setResults] = useState<number[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<DiceResult[]>([]);

  const rollDice = () => {
    setIsRolling(true);

    // Animation effect
    let rolls = 0;
    const interval = setInterval(() => {
      const tempResults = Array.from(
        { length: diceCount },
        () => Math.floor(Math.random() * selectedDice.sides) + 1
      );
      setResults(tempResults);
      rolls++;

      if (rolls >= 10) {
        clearInterval(interval);

        // Final roll
        const finalResults = Array.from(
          { length: diceCount },
          () => Math.floor(Math.random() * selectedDice.sides) + 1
        );
        setResults(finalResults);

        // Add to history
        setHistory((prev) =>
          [
            {
              type: `${diceCount}${selectedDice.label}`,
              values: finalResults,
              total: finalResults.reduce((a, b) => a + b, 0),
              timestamp: new Date(),
            },
            ...prev,
          ].slice(0, 10)
        );

        setIsRolling(false);
      }
    }, 50);
  };

  const total = results.reduce((a, b) => a + b, 0);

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
                    className={cn("space-y-4", isRolling && "animate-pulse")}
                  >
                    {/* Dice Results */}
                    <div className="flex flex-wrap justify-center gap-3">
                      {results.map((value, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold text-white shadow-lg bg-gradient-to-br",
                            selectedDice.color
                          )}
                        >
                          {value}
                        </div>
                      ))}
                    </div>

                    {/* Total */}
                    {results.length > 1 && (
                      <div className="pt-4">
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-4xl font-bold">{total}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-muted-foreground py-8">
                    <Dices className="h-16 w-16 mx-auto mb-4 opacity-20" />
                    <p>Select dice and click roll</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Dice Selection */}
          <Card>
            <CardContent className="p-6 space-y-6">
              {/* Dice Type */}
              <div className="space-y-3">
                <Label>Dice Type</Label>
                <div className="grid grid-cols-7 gap-2">
                  {DICE_TYPES.map((dice) => (
                    <Button
                      key={dice.sides}
                      variant={
                        selectedDice.sides === dice.sides
                          ? "default"
                          : "outline"
                      }
                      onClick={() => setSelectedDice(dice)}
                      className={cn(
                        "h-12",
                        selectedDice.sides === dice.sides &&
                          `bg-gradient-to-br ${dice.color} hover:opacity-90`
                      )}
                    >
                      {dice.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Number of Dice */}
              <div className="space-y-3">
                <Label>Number of Dice</Label>
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setDiceCount(Math.max(1, diceCount - 1))}
                    disabled={diceCount <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-4xl font-bold w-16 text-center">
                    {diceCount}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setDiceCount(Math.min(10, diceCount + 1))}
                    disabled={diceCount >= 10}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Rolling {diceCount}
                  {selectedDice.label} (1-{selectedDice.sides})
                </p>
              </div>

              {/* Roll Button */}
              <Button
                onClick={rollDice}
                disabled={isRolling}
                size="lg"
                className={cn(
                  "w-full bg-gradient-to-br",
                  selectedDice.color,
                  "hover:opacity-90"
                )}
              >
                <RotateCw
                  className={cn("mr-2 h-5 w-5", isRolling && "animate-spin")}
                />
                Roll {diceCount}
                {selectedDice.label}
              </Button>
            </CardContent>
          </Card>

          {/* History */}
          {history.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <History className="h-4 w-4" />
                    Roll History
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setHistory([])}
                  >
                    Clear
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {history.map((roll, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <span className="font-medium">{roll.type}</span>
                      <span className="text-muted-foreground font-mono">
                        [{roll.values.join(", ")}]
                      </span>
                      <span className="font-bold">{roll.total}</span>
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
