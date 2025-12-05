"use client";

import { useState, useMemo } from "react";
import { Home, Copy, RotateCcw } from "lucide-react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function MortgageCalculator() {
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState([4.5]);
  const [loanTerm, setLoanTerm] = useState([30]);
  const [downPayment, setDownPayment] = useState("");

  const calculations = useMemo(() => {
    const principal = parseFloat(loanAmount) || 0;
    const down = parseFloat(downPayment) || 0;
    const rate = interestRate[0] / 100 / 12; // Monthly interest rate
    const months = loanTerm[0] * 12;
    const loanPrincipal = Math.max(0, principal - down);

    if (loanPrincipal <= 0 || rate <= 0 || months <= 0) return null;

    // M = P [ r(1 + r)^n ] / [ (1 + r)^n - 1 ]
    const monthlyPayment =
      (loanPrincipal * rate * Math.pow(1 + rate, months)) /
      (Math.pow(1 + rate, months) - 1);

    const totalPayment = monthlyPayment * months;
    const totalInterest = totalPayment - loanPrincipal;

    return {
      loanAmount: principal,
      downPayment: down,
      loanPrincipal: parseFloat(loanPrincipal.toFixed(2)),
      monthlyPayment: parseFloat(monthlyPayment.toFixed(2)),
      totalPayment: parseFloat(totalPayment.toFixed(2)),
      totalInterest: parseFloat(totalInterest.toFixed(2)),
      interestRate: interestRate[0],
      loanTerm: loanTerm[0],
    };
  }, [loanAmount, interestRate, loanTerm, downPayment]);

  const reset = () => {
    setLoanAmount("");
    setInterestRate([4.5]);
    setLoanTerm([30]);
    setDownPayment("");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!calculations) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Mortgage Calculation:
Loan Amount: $${calculations.loanAmount.toFixed(2)}
Down Payment: $${calculations.downPayment.toFixed(2)}
Loan Principal: $${calculations.loanPrincipal.toFixed(2)}
Interest Rate: ${calculations.interestRate}%
Loan Term: ${calculations.loanTerm} years
Monthly Payment: $${calculations.monthlyPayment.toFixed(2)}
Total Interest: $${calculations.totalInterest.toFixed(2)}
Total Payment: $${calculations.totalPayment.toFixed(2)}`;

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
              <Home className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Mortgage Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate your monthly mortgage payments
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Mortgage Details</CardTitle>
              <CardDescription>Enter loan information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="loan-amount">Loan Amount ($)</Label>
                <Input
                  id="loan-amount"
                  type="number"
                  min="0"
                  step="1000"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  placeholder="0"
                  className="mt-1 text-lg"
                />
              </div>

              <div>
                <Label htmlFor="down-payment">Down Payment ($)</Label>
                <Input
                  id="down-payment"
                  type="number"
                  min="0"
                  step="1000"
                  value={downPayment}
                  onChange={(e) => setDownPayment(e.target.value)}
                  placeholder="0"
                  className="mt-1"
                />
                {loanAmount && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {((parseFloat(downPayment || "0") / parseFloat(loanAmount)) * 100).toFixed(1)}% down payment
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Interest Rate: {interestRate[0]}%</Label>
                  <Badge variant="outline">{interestRate[0]}%</Badge>
                </div>
                <Slider
                  value={interestRate}
                  onValueChange={setInterestRate}
                  min={1}
                  max={15}
                  step={0.1}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Loan Term: {loanTerm[0]} years</Label>
                  <Badge variant="outline">{loanTerm[0]} years</Badge>
                </div>
                <Slider
                  value={loanTerm}
                  onValueChange={setLoanTerm}
                  min={5}
                  max={40}
                  step={1}
                  className="w-full"
                />
                <div className="flex gap-2 mt-2">
                  {[15, 20, 25, 30].map((years) => (
                    <Button
                      key={years}
                      onClick={() => setLoanTerm([years])}
                      variant={loanTerm[0] === years ? "default" : "outline"}
                      size="sm"
                    >
                      {years} years
                    </Button>
                  ))}
                </div>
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
                <CardTitle>Mortgage Calculation Result</CardTitle>
                <CardDescription>Your mortgage breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">Monthly Payment</p>
                    <p className="text-4xl font-bold text-primary">
                      ${calculations.monthlyPayment.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Loan Principal</p>
                    <p className="text-xl font-bold">${calculations.loanPrincipal.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Interest</p>
                    <p className="text-xl font-bold text-destructive">
                      ${calculations.totalInterest.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Payment</p>
                    <p className="text-xl font-bold">${calculations.totalPayment.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Interest Rate</p>
                    <p className="text-xl font-bold">{calculations.interestRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Mortgage Calculator</AlertTitle>
            <AlertDescription>
              This calculator uses the standard mortgage formula. It does not include
              property taxes, homeowners insurance, PMI, or HOA fees. Consult with a
              mortgage professional for accurate estimates including all costs.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
