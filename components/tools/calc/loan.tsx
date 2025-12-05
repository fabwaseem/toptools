"use client";

import { useState, useMemo } from "react";
import { Landmark, DollarSign, Percent, CalendarDays } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export function LoanCalculator() {
  const [principal, setPrincipal] = useState(250000);
  const [interestRate, setInterestRate] = useState(6.5);
  const [loanTerm, setLoanTerm] = useState(30);

  const calculations = useMemo(() => {
    const monthlyRate = interestRate / 100 / 12;
    const numPayments = loanTerm * 12;

    if (monthlyRate === 0) {
      const monthlyPayment = principal / numPayments;
      return {
        monthlyPayment: monthlyPayment.toFixed(2),
        totalPayment: principal.toFixed(2),
        totalInterest: "0.00",
        payoffDate: new Date(
          Date.now() + numPayments * 30.44 * 24 * 60 * 60 * 1000
        ).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      };
    }

    const monthlyPayment =
      (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
      (Math.pow(1 + monthlyRate, numPayments) - 1);

    const totalPayment = monthlyPayment * numPayments;
    const totalInterest = totalPayment - principal;

    const payoffDate = new Date(
      Date.now() + numPayments * 30.44 * 24 * 60 * 60 * 1000
    );

    return {
      monthlyPayment: monthlyPayment.toFixed(2),
      totalPayment: totalPayment.toFixed(2),
      totalInterest: totalInterest.toFixed(2),
      payoffDate: payoffDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
    };
  }, [principal, interestRate, loanTerm]);

  const principalPercent =
    (principal / parseFloat(calculations.totalPayment)) * 100;
  const interestPercent =
    (parseFloat(calculations.totalInterest) /
      parseFloat(calculations.totalPayment)) *
    100;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Inputs */}
          <Card>
            <CardContent className="p-6 space-y-8">
              {/* Principal */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Loan Amount</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      value={principal}
                      onChange={(e) =>
                        setPrincipal(parseFloat(e.target.value) || 0)
                      }
                      className="w-40 pl-8 text-right"
                    />
                  </div>
                </div>
                <Slider
                  value={[principal]}
                  onValueChange={(v) => setPrincipal(v[0])}
                  min={10000}
                  max={1000000}
                  step={5000}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>$10,000</span>
                  <span>$1,000,000</span>
                </div>
              </div>

              {/* Interest Rate */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Interest Rate (Annual)</Label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={interestRate}
                      onChange={(e) =>
                        setInterestRate(parseFloat(e.target.value) || 0)
                      }
                      step={0.1}
                      className="w-24 text-right pr-8"
                    />
                    <Percent className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                <Slider
                  value={[interestRate]}
                  onValueChange={(v) => setInterestRate(v[0])}
                  min={0}
                  max={15}
                  step={0.1}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>0%</span>
                  <span>15%</span>
                </div>
              </div>

              {/* Loan Term */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Loan Term</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={loanTerm}
                      onChange={(e) =>
                        setLoanTerm(parseInt(e.target.value) || 1)
                      }
                      className="w-20 text-right"
                    />
                    <span className="text-muted-foreground">years</span>
                  </div>
                </div>
                <Slider
                  value={[loanTerm]}
                  onValueChange={(v) => setLoanTerm(v[0])}
                  min={1}
                  max={40}
                  step={1}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>1 year</span>
                  <span>40 years</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <p className="text-sm text-muted-foreground mb-1">
                  Monthly Payment
                </p>
                <p className="text-5xl font-bold text-primary">
                  ${Number(calculations.monthlyPayment).toLocaleString()}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="text-center p-4 bg-background rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Total Principal
                  </p>
                  <p className="text-xl font-bold">
                    ${principal.toLocaleString()}
                  </p>
                </div>
                <div className="text-center p-4 bg-background rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Total Interest
                  </p>
                  <p className="text-xl font-bold">
                    ${Number(calculations.totalInterest).toLocaleString()}
                  </p>
                </div>
                <div className="text-center p-4 bg-background rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Cost</p>
                  <p className="text-xl font-bold">
                    ${Number(calculations.totalPayment).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Visual Breakdown */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Payment Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-8 rounded-full overflow-hidden flex bg-muted">
                <div
                  className="bg-primary transition-all"
                  style={{ width: `${principalPercent}%` }}
                />
                <div
                  className="bg-orange-500 transition-all"
                  style={{ width: `${interestPercent}%` }}
                />
              </div>
              <div className="flex justify-between mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm">
                    Principal ({principalPercent.toFixed(1)}%)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500" />
                  <span className="text-sm">
                    Interest ({interestPercent.toFixed(1)}%)
                  </span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-muted rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Payoff Date
                  </span>
                </div>
                <span className="font-medium">{calculations.payoffDate}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
