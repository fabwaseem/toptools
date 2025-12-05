"use client";

import { useState, useMemo } from "react";
import { Banknote, Copy, RotateCcw } from "lucide-react";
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

export function LoanCalculator() {
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState([5.0]);
  const [loanTerm, setLoanTerm] = useState([5]);
  const [loanType, setLoanType] = useState<"fixed" | "simple">("fixed");

  const calculations = useMemo(() => {
    const principal = parseFloat(loanAmount) || 0;
    const rate = interestRate[0] / 100;
    const years = loanTerm[0];

    if (principal <= 0 || rate <= 0 || years <= 0) return null;

    let monthlyPayment = 0;
    let totalInterest = 0;

    if (loanType === "fixed") {
      // Fixed-rate loan: M = P [ r(1 + r)^n ] / [ (1 + r)^n - 1 ]
      const monthlyRate = rate / 12;
      const months = years * 12;
      monthlyPayment =
        (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);
      totalInterest = monthlyPayment * months - principal;
    } else {
      // Simple interest loan
      totalInterest = principal * rate * years;
      monthlyPayment = (principal + totalInterest) / (years * 12);
    }

    const totalPayment = principal + totalInterest;

    return {
      loanAmount: principal,
      monthlyPayment: parseFloat(monthlyPayment.toFixed(2)),
      totalInterest: parseFloat(totalInterest.toFixed(2)),
      totalPayment: parseFloat(totalPayment.toFixed(2)),
      interestRate: interestRate[0],
      loanTerm: loanTerm[0],
      loanType,
    };
  }, [loanAmount, interestRate, loanTerm, loanType]);

  const reset = () => {
    setLoanAmount("");
    setInterestRate([5.0]);
    setLoanTerm([5]);
    setLoanType("fixed");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!calculations) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Loan Calculation:
Loan Amount: $${calculations.loanAmount.toFixed(2)}
Interest Rate: ${calculations.interestRate}%
Loan Term: ${calculations.loanTerm} years
Loan Type: ${calculations.loanType === "fixed" ? "Fixed Rate" : "Simple Interest"}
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
              <Banknote className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Loan Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate loan payments and interest
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Loan Details</CardTitle>
              <CardDescription>Enter loan information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Loan Type</Label>
                <Tabs
                  value={loanType}
                  onValueChange={(v) => setLoanType(v as "fixed" | "simple")}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="fixed">Fixed Rate</TabsTrigger>
                    <TabsTrigger value="simple">Simple Interest</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div>
                <Label htmlFor="loan-amount">Loan Amount ($)</Label>
                <Input
                  id="loan-amount"
                  type="number"
                  min="0"
                  step="100"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  placeholder="0"
                  className="mt-1 text-lg"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Interest Rate: {interestRate[0]}%</Label>
                  <Badge variant="outline">{interestRate[0]}%</Badge>
                </div>
                <Slider
                  value={interestRate}
                  onValueChange={setInterestRate}
                  min={0.1}
                  max={30}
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
                  min={1}
                  max={30}
                  step={1}
                  className="w-full"
                />
                <div className="flex gap-2 mt-2">
                  {[1, 3, 5, 10, 15, 20, 30].map((years) => (
                    <Button
                      key={years}
                      onClick={() => setLoanTerm([years])}
                      variant={loanTerm[0] === years ? "default" : "outline"}
                      size="sm"
                    >
                      {years}y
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
                <CardTitle>Loan Calculation Result</CardTitle>
                <CardDescription>Your loan breakdown</CardDescription>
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
                    <p className="text-sm text-muted-foreground">Loan Amount</p>
                    <p className="text-xl font-bold">${calculations.loanAmount.toFixed(2)}</p>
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
                    <p className="text-sm text-muted-foreground">Loan Term</p>
                    <p className="text-xl font-bold">{calculations.loanTerm} years</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Loan Types</AlertTitle>
            <AlertDescription>
              <strong>Fixed Rate:</strong> Interest is calculated using compound interest formula.
              <strong>Simple Interest:</strong> Interest is calculated only on the principal amount.
              Most personal loans use fixed-rate calculations.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
