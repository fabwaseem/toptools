"use client";

import { useState, useMemo } from "react";
import { Receipt, Copy, RotateCcw } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function TipCalculator() {
  const [billAmount, setBillAmount] = useState("");
  const [tipPercent, setTipPercent] = useState([15]);
  const [people, setPeople] = useState("1");

  const calculations = useMemo(() => {
    const bill = parseFloat(billAmount) || 0;
    const tip = tipPercent[0];
    const numPeople = parseInt(people) || 1;

    if (bill <= 0) return null;

    const tipAmount = (bill * tip) / 100;
    const total = bill + tipAmount;
    const tipPerPerson = tipAmount / numPeople;
    const totalPerPerson = total / numPeople;

    return {
      bill,
      tipPercent: tip,
      tipAmount: parseFloat(tipAmount.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      people: numPeople,
      tipPerPerson: parseFloat(tipPerPerson.toFixed(2)),
      totalPerPerson: parseFloat(totalPerPerson.toFixed(2)),
    };
  }, [billAmount, tipPercent, people]);

  const setQuickTip = (percent: number) => {
    setTipPercent([percent]);
  };

  const reset = () => {
    setBillAmount("");
    setTipPercent([15]);
    setPeople("1");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!calculations) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Tip Calculation:
Bill: $${calculations.bill.toFixed(2)}
Tip (${calculations.tipPercent}%): $${calculations.tipAmount.toFixed(2)}
Total: $${calculations.total.toFixed(2)}
${calculations.people > 1 ? `Per Person: $${calculations.totalPerPerson.toFixed(2)}` : ""}`;

    try {
      await navigator.clipboard.writeText(resultText);
      toast.success("Result copied to clipboard");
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
              <Receipt className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Tip Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate tips and split bills
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Bill Details</CardTitle>
              <CardDescription>Enter bill amount and tip percentage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="bill">Bill Amount ($)</Label>
                <Input
                  id="bill"
                  type="number"
                  min="0"
                  step="0.01"
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                  placeholder="0.00"
                  className="mt-1 text-lg"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Tip Percentage: {tipPercent[0]}%</Label>
                  <Badge variant="outline">{tipPercent[0]}%</Badge>
                </div>
                <Slider
                  value={tipPercent}
                  onValueChange={setTipPercent}
                  min={0}
                  max={50}
                  step={1}
                  className="w-full"
                />
                <div className="flex gap-2 mt-2">
                  {[10, 15, 18, 20, 25].map((percent) => (
                    <Button
                      key={percent}
                      onClick={() => setQuickTip(percent)}
                      variant={tipPercent[0] === percent ? "default" : "outline"}
                      size="sm"
                    >
                      {percent}%
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="people">Number of People</Label>
                <Input
                  id="people"
                  type="number"
                  min="1"
                  value={people}
                  onChange={(e) => setPeople(e.target.value)}
                  placeholder="1"
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {calculations && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Calculation Result</CardTitle>
                <CardDescription>Your tip calculation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Bill Amount</p>
                    <p className="text-2xl font-bold">${calculations.bill.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Tip ({calculations.tipPercent}%)</p>
                    <p className="text-2xl font-bold text-primary">
                      ${calculations.tipAmount.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                    <p className="text-4xl font-bold text-primary">
                      ${calculations.total.toFixed(2)}
                    </p>
                  </div>
                </div>

                {calculations.people > 1 && (
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="p-4 bg-background rounded-lg">
                      <p className="text-sm text-muted-foreground">Tip per Person</p>
                      <p className="text-xl font-bold">
                        ${calculations.tipPerPerson.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-4 bg-background rounded-lg">
                      <p className="text-sm text-muted-foreground">Total per Person</p>
                      <p className="text-xl font-bold">
                        ${calculations.totalPerPerson.toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={copyResult} variant="outline" className="flex-1">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Result
                  </Button>
                  <Button onClick={reset} variant="outline" className="flex-1">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Tip Guidelines</AlertTitle>
            <AlertDescription>
              Standard tip percentages: 15% (average service), 18% (good service),
              20% (excellent service), 25% (exceptional service). Adjust based on
              service quality and local customs.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
