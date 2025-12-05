"use client";

import { useState, useMemo } from "react";
import { Receipt, Users, DollarSign } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

const TIP_PRESETS = [10, 15, 18, 20, 25];

export function TipCalculator() {
  const [billAmount, setBillAmount] = useState("");
  const [tipPercent, setTipPercent] = useState(15);
  const [numPeople, setNumPeople] = useState(1);

  const calculations = useMemo(() => {
    const bill = parseFloat(billAmount) || 0;
    const tipAmount = bill * (tipPercent / 100);
    const total = bill + tipAmount;
    const perPerson = numPeople > 0 ? total / numPeople : total;
    const tipPerPerson = numPeople > 0 ? tipAmount / numPeople : tipAmount;

    return {
      tipAmount: tipAmount.toFixed(2),
      total: total.toFixed(2),
      perPerson: perPerson.toFixed(2),
      tipPerPerson: tipPerPerson.toFixed(2),
    };
  }, [billAmount, tipPercent, numPeople]);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Bill Input */}
          <Card>
            <CardContent className="p-6 space-y-6">
              {/* Bill Amount */}
              <div>
                <Label htmlFor="bill">Bill Amount</Label>
                <div className="relative mt-1">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="bill"
                    type="number"
                    min="0"
                    step="0.01"
                    value={billAmount}
                    onChange={(e) => setBillAmount(e.target.value)}
                    placeholder="0.00"
                    className="pl-10 text-2xl h-14"
                  />
                </div>
              </div>

              {/* Tip Percentage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Tip Percentage</Label>
                  <span className="text-2xl font-bold text-primary">
                    {tipPercent}%
                  </span>
                </div>
                <Slider
                  value={[tipPercent]}
                  onValueChange={(v) => setTipPercent(v[0])}
                  min={0}
                  max={50}
                  step={1}
                  className="mb-4"
                />
                <div className="flex flex-wrap gap-2">
                  {TIP_PRESETS.map((preset) => (
                    <Button
                      key={preset}
                      variant={tipPercent === preset ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTipPercent(preset)}
                    >
                      {preset}%
                    </Button>
                  ))}
                </div>
              </div>

              {/* Split */}
              <div>
                <Label htmlFor="people">Split Between</Label>
                <div className="flex items-center gap-4 mt-1">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setNumPeople(Math.max(1, numPeople - 1))}
                    disabled={numPeople <= 1}
                  >
                    -
                  </Button>
                  <div className="flex items-center gap-2 flex-1 justify-center">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <span className="text-2xl font-bold">{numPeople}</span>
                    <span className="text-muted-foreground">
                      {numPeople === 1 ? "person" : "people"}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setNumPeople(numPeople + 1)}
                  >
                    +
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardContent className="p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <ResultItem
                  label="Tip Amount"
                  value={`$${calculations.tipAmount}`}
                />
                <ResultItem
                  label="Total"
                  value={`$${calculations.total}`}
                  highlight
                />
                {numPeople > 1 && (
                  <>
                    <ResultItem
                      label="Tip Per Person"
                      value={`$${calculations.tipPerPerson}`}
                    />
                    <ResultItem
                      label="Per Person Total"
                      value={`$${calculations.perPerson}`}
                      highlight
                    />
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Tips Table */}
          {parseFloat(billAmount) > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Quick Reference</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Tip %</th>
                        <th className="text-right py-2">Tip</th>
                        <th className="text-right py-2">Total</th>
                        {numPeople > 1 && (
                          <th className="text-right py-2">Per Person</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {TIP_PRESETS.map((percent) => {
                        const bill = parseFloat(billAmount) || 0;
                        const tip = bill * (percent / 100);
                        const total = bill + tip;
                        const perPerson = total / numPeople;
                        return (
                          <tr key={percent} className="border-b last:border-0">
                            <td className="py-2 font-medium">{percent}%</td>
                            <td className="py-2 text-right">
                              ${tip.toFixed(2)}
                            </td>
                            <td className="py-2 text-right">
                              ${total.toFixed(2)}
                            </td>
                            {numPeople > 1 && (
                              <td className="py-2 text-right">
                                ${perPerson.toFixed(2)}
                              </td>
                            )}
                          </tr>
                        );
                      })}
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

function ResultItem({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-lg ${
        highlight ? "bg-primary/20" : "bg-background"
      }`}
    >
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className={`text-2xl font-bold ${highlight ? "text-primary" : ""}`}>
        {value}
      </div>
    </div>
  );
}
