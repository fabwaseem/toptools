"use client";

import { useState, useMemo } from "react";
import { TrendingUp, Copy, RotateCcw } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function InvestmentCalculator() {
  const [initialAmount, setInitialAmount] = useState("");
  const [monthlyContribution, setMonthlyContribution] = useState("");
  const [annualRate, setAnnualRate] = useState([7.0]);
  const [years, setYears] = useState([10]);
  const [compoundFrequency, setCompoundFrequency] = useState<"monthly" | "yearly">("monthly");

  const calculations = useMemo(() => {
    const principal = parseFloat(initialAmount) || 0;
    const monthly = parseFloat(monthlyContribution) || 0;
    const rate = annualRate[0] / 100;
    const numYears = years[0];
    const periodsPerYear = compoundFrequency === "monthly" ? 12 : 1;
    const periods = numYears * periodsPerYear;
    const periodRate = rate / periodsPerYear;

    if (numYears <= 0) return null;

    // Future Value = P(1 + r)^n + PMT * [((1 + r)^n - 1) / r]
    // Where P = principal, PMT = monthly payment, r = rate per period, n = number of periods
    const principalFV = principal * Math.pow(1 + periodRate, periods);
    const contributionFV =
      monthly > 0
        ? monthly *
          ((Math.pow(1 + periodRate, periods) - 1) / periodRate)
        : 0;
    const futureValue = principalFV + contributionFV;
    const totalContributions = principal + monthly * periods;
    const totalInterest = futureValue - totalContributions;

    return {
      initialAmount: principal,
      monthlyContribution: monthly,
      futureValue: parseFloat(futureValue.toFixed(2)),
      totalContributions: parseFloat(totalContributions.toFixed(2)),
      totalInterest: parseFloat(totalInterest.toFixed(2)),
      annualRate: annualRate[0],
      years: numYears,
      compoundFrequency,
    };
  }, [initialAmount, monthlyContribution, annualRate, years, compoundFrequency]);

  const reset = () => {
    setInitialAmount("");
    setMonthlyContribution("");
    setAnnualRate([7.0]);
    setYears([10]);
    setCompoundFrequency("monthly");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!calculations) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Investment Calculation:
Initial Amount: $${calculations.initialAmount.toFixed(2)}
Monthly Contribution: $${calculations.monthlyContribution.toFixed(2)}
Annual Rate: ${calculations.annualRate}%
Years: ${calculations.years}
Future Value: $${calculations.futureValue.toFixed(2)}
Total Contributions: $${calculations.totalContributions.toFixed(2)}
Total Interest Earned: $${calculations.totalInterest.toFixed(2)}`;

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
              <TrendingUp className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Investment Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate investment returns and growth
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Investment Details</CardTitle>
              <CardDescription>Enter your investment information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="initial">Initial Investment ($)</Label>
                <Input
                  id="initial"
                  type="number"
                  min="0"
                  step="100"
                  value={initialAmount}
                  onChange={(e) => setInitialAmount(e.target.value)}
                  placeholder="0"
                  className="mt-1 text-lg"
                />
              </div>

              <div>
                <Label htmlFor="monthly">Monthly Contribution ($)</Label>
                <Input
                  id="monthly"
                  type="number"
                  min="0"
                  step="10"
                  value={monthlyContribution}
                  onChange={(e) => setMonthlyContribution(e.target.value)}
                  placeholder="0"
                  className="mt-1"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Annual Return Rate: {annualRate[0]}%</Label>
                  <Badge variant="outline">{annualRate[0]}%</Badge>
                </div>
                <Slider
                  value={annualRate}
                  onValueChange={setAnnualRate}
                  min={0}
                  max={20}
                  step={0.1}
                  className="w-full"
                />
                <div className="flex gap-2 mt-2">
                  {[5, 7, 10, 12, 15].map((rate) => (
                    <Button
                      key={rate}
                      onClick={() => setAnnualRate([rate])}
                      variant={annualRate[0] === rate ? "default" : "outline"}
                      size="sm"
                    >
                      {rate}%
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Investment Period: {years[0]} years</Label>
                  <Badge variant="outline">{years[0]} years</Badge>
                </div>
                <Slider
                  value={years}
                  onValueChange={setYears}
                  min={1}
                  max={50}
                  step={1}
                  className="w-full"
                />
                <div className="flex gap-2 mt-2">
                  {[5, 10, 15, 20, 30, 40].map((y) => (
                    <Button
                      key={y}
                      onClick={() => setYears([y])}
                      variant={years[0] === y ? "default" : "outline"}
                      size="sm"
                    >
                      {y}y
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Compounding Frequency</Label>
                <Tabs
                  value={compoundFrequency}
                  onValueChange={(v) => setCompoundFrequency(v as "monthly" | "yearly")}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    <TabsTrigger value="yearly">Yearly</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="flex gap-2">
                <Button onClick={reset} variant="outline" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                {calculations && (
                  <Button onClick={copyResult} variant="outline" className="flex-1">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {calculations && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Investment Calculation Result</CardTitle>
                <CardDescription>Your investment growth projection</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">Future Value</p>
                    <p className="text-4xl font-bold text-primary">
                      ${calculations.futureValue.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Contributions</p>
                    <p className="text-xl font-bold">
                      ${calculations.totalContributions.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Interest Earned</p>
                    <p className="text-xl font-bold text-green-600">
                      ${calculations.totalInterest.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Return on Investment</p>
                  <p className="text-lg font-bold">
                    {((calculations.totalInterest / calculations.totalContributions) * 100).toFixed(1)}%
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Investment Calculator</AlertTitle>
            <AlertDescription>
              This calculator uses compound interest formulas. Returns are not guaranteed
              and actual results may vary. Historical stock market returns average around
              7-10% annually, but past performance does not guarantee future results.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
