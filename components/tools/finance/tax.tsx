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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

// Simplified tax brackets (2024 US Federal Tax Brackets - Single)
const TAX_BRACKETS = [
  { min: 0, max: 11000, rate: 0.10 },
  { min: 11000, max: 44725, rate: 0.12 },
  { min: 44725, max: 95375, rate: 0.22 },
  { min: 95375, max: 201050, rate: 0.24 },
  { min: 201050, max: 252525, rate: 0.32 },
  { min: 252525, max: 578125, rate: 0.35 },
  { min: 578125, max: Infinity, rate: 0.37 },
];

export function TaxCalculator() {
  const [income, setIncome] = useState("");
  const [filingStatus, setFilingStatus] = useState<"single" | "married">("single");
  const [deductions, setDeductions] = useState("");

  const calculations = useMemo(() => {
    const grossIncome = parseFloat(income) || 0;
    const totalDeductions = parseFloat(deductions) || 0;

    if (grossIncome <= 0) return null;

    const taxableIncome = Math.max(0, grossIncome - totalDeductions);
    let totalTax = 0;
    const bracketDetails: Array<{ bracket: string; taxable: number; tax: number }> = [];

    for (const bracket of TAX_BRACKETS) {
      if (taxableIncome <= bracket.min) break;

      const taxableInBracket = Math.min(taxableIncome, bracket.max) - bracket.min;
      const taxInBracket = taxableInBracket * bracket.rate;
      totalTax += taxInBracket;

      if (taxableInBracket > 0) {
        bracketDetails.push({
          bracket: `${bracket.rate * 100}%`,
          taxable: parseFloat(taxableInBracket.toFixed(2)),
          tax: parseFloat(taxInBracket.toFixed(2)),
        });
      }
    }

    const effectiveRate = (totalTax / grossIncome) * 100;
    const marginalRate = TAX_BRACKETS.find((b) => taxableIncome >= b.min && taxableIncome < b.max)?.rate || 0;
    const netIncome = grossIncome - totalTax;

    return {
      grossIncome: parseFloat(grossIncome.toFixed(2)),
      deductions: parseFloat(totalDeductions.toFixed(2)),
      taxableIncome: parseFloat(taxableIncome.toFixed(2)),
      totalTax: parseFloat(totalTax.toFixed(2)),
      netIncome: parseFloat(netIncome.toFixed(2)),
      effectiveRate: parseFloat(effectiveRate.toFixed(2)),
      marginalRate: parseFloat((marginalRate * 100).toFixed(1)),
      bracketDetails,
    };
  }, [income, deductions, filingStatus]);

  const reset = () => {
    setIncome("");
    setDeductions("");
    setFilingStatus("single");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!calculations) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Tax Calculation:
Gross Income: $${calculations.grossIncome.toFixed(2)}
Deductions: $${calculations.deductions.toFixed(2)}
Taxable Income: $${calculations.taxableIncome.toFixed(2)}
Total Tax: $${calculations.totalTax.toFixed(2)}
Net Income: $${calculations.netIncome.toFixed(2)}
Effective Rate: ${calculations.effectiveRate.toFixed(2)}%`;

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
                Tax Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate income tax estimates
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Tax Information</CardTitle>
              <CardDescription>Enter your income and deductions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="income">Annual Gross Income ($)</Label>
                <Input
                  id="income"
                  type="number"
                  min="0"
                  step="0.01"
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  placeholder="0.00"
                  className="mt-1 text-lg"
                />
              </div>

              <div>
                <Label htmlFor="deductions">Total Deductions ($)</Label>
                <Input
                  id="deductions"
                  type="number"
                  min="0"
                  step="0.01"
                  value={deductions}
                  onChange={(e) => setDeductions(e.target.value)}
                  placeholder="0.00"
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Standard deduction, itemized deductions, etc.
                </p>
              </div>

              <div>
                <Label>Filing Status</Label>
                <Tabs
                  value={filingStatus}
                  onValueChange={(v) => setFilingStatus(v as "single" | "married")}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="single">Single</TabsTrigger>
                    <TabsTrigger value="married">Married</TabsTrigger>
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
                <CardTitle>Tax Calculation Result</CardTitle>
                <CardDescription>Your tax breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Gross Income</p>
                    <p className="text-xl font-bold">${calculations.grossIncome.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Deductions</p>
                    <p className="text-xl font-bold">${calculations.deductions.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Taxable Income</p>
                    <p className="text-xl font-bold">${calculations.taxableIncome.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Tax</p>
                    <p className="text-xl font-bold text-destructive">
                      ${calculations.totalTax.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">Net Income (After Tax)</p>
                    <p className="text-4xl font-bold text-primary">
                      ${calculations.netIncome.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Effective Tax Rate</p>
                    <p className="text-lg font-bold">{calculations.effectiveRate.toFixed(2)}%</p>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Marginal Tax Rate</p>
                    <p className="text-lg font-bold">{calculations.marginalRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Disclaimer</AlertTitle>
            <AlertDescription>
              This calculator provides estimates based on simplified 2024 US Federal tax brackets.
              Actual tax liability may vary based on state taxes, credits, and other factors.
              Consult a tax professional for accurate calculations.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
