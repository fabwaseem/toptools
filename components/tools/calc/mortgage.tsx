"use client";

import { useState, useMemo } from "react";
import { Home, Calculator, DollarSign, PieChart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

export function MortgageCalculator() {
  const [homePrice, setHomePrice] = useState(300000);
  const [downPayment, setDownPayment] = useState(60000);
  const [loanTerm, setLoanTerm] = useState(30);
  const [interestRate, setInterestRate] = useState(6.5);
  const [propertyTax, setPropertyTax] = useState(3600);
  const [homeInsurance, setHomeInsurance] = useState(1200);

  const downPaymentPercent = useMemo(
    () => ((downPayment / homePrice) * 100).toFixed(1),
    [downPayment, homePrice]
  );

  const calculations = useMemo(() => {
    const principal = homePrice - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = loanTerm * 12;

    // Monthly principal + interest
    let monthlyPI = 0;
    if (monthlyRate > 0) {
      monthlyPI =
        (principal *
          (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments))) /
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    } else {
      monthlyPI = principal / numberOfPayments;
    }

    const monthlyTax = propertyTax / 12;
    const monthlyInsurance = homeInsurance / 12;
    const monthlyTotal = monthlyPI + monthlyTax + monthlyInsurance;

    const totalPayments = monthlyPI * numberOfPayments;
    const totalInterest = totalPayments - principal;

    return {
      principal,
      monthlyPI,
      monthlyTax,
      monthlyInsurance,
      monthlyTotal,
      totalPayments,
      totalInterest,
      numberOfPayments,
    };
  }, [
    homePrice,
    downPayment,
    loanTerm,
    interestRate,
    propertyTax,
    homeInsurance,
  ]);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Monthly Payment Summary */}
          <Card className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border-blue-500/20">
            <CardContent className="p-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">
                Monthly Payment
              </p>
              <p className="text-5xl font-bold mb-2">
                {formatCurrency(calculations.monthlyTotal)}
              </p>
              <div className="flex justify-center gap-6 text-sm text-muted-foreground">
                <span>
                  Principal & Interest: {formatCurrency(calculations.monthlyPI)}
                </span>
                <span>Tax: {formatCurrency(calculations.monthlyTax)}</span>
                <span>
                  Insurance: {formatCurrency(calculations.monthlyInsurance)}
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Inputs */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Loan Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Home Price</Label>
                    <span className="text-sm font-medium">
                      {formatCurrency(homePrice)}
                    </span>
                  </div>
                  <Slider
                    value={[homePrice]}
                    onValueChange={([v]) => {
                      setHomePrice(v);
                      if (downPayment > v * 0.5) setDownPayment(v * 0.2);
                    }}
                    min={50000}
                    max={2000000}
                    step={5000}
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Down Payment ({downPaymentPercent}%)</Label>
                    <span className="text-sm font-medium">
                      {formatCurrency(downPayment)}
                    </span>
                  </div>
                  <Slider
                    value={[downPayment]}
                    onValueChange={([v]) => setDownPayment(v)}
                    min={0}
                    max={homePrice * 0.5}
                    step={1000}
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Loan Term</Label>
                    <span className="text-sm font-medium">
                      {loanTerm} years
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {[15, 20, 30].map((term) => (
                      <Button
                        key={term}
                        variant={loanTerm === term ? "default" : "outline"}
                        size="sm"
                        onClick={() => setLoanTerm(term)}
                      >
                        {term} yr
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label>Interest Rate</Label>
                    <span className="text-sm font-medium">{interestRate}%</span>
                  </div>
                  <Slider
                    value={[interestRate]}
                    onValueChange={([v]) => setInterestRate(v)}
                    min={1}
                    max={15}
                    step={0.125}
                  />
                </div>

                <div className="grid gap-4 grid-cols-2">
                  <div>
                    <Label htmlFor="tax">Annual Property Tax</Label>
                    <Input
                      id="tax"
                      type="number"
                      value={propertyTax}
                      onChange={(e) =>
                        setPropertyTax(parseInt(e.target.value) || 0)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="insurance">Annual Insurance</Label>
                    <Input
                      id="insurance"
                      type="number"
                      value={homeInsurance}
                      onChange={(e) =>
                        setHomeInsurance(parseInt(e.target.value) || 0)
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Summary */}
            <div className="space-y-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Loan Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Loan Amount</span>
                      <span className="font-medium">
                        {formatCurrency(calculations.principal)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">
                        Total Interest
                      </span>
                      <span className="font-medium text-red-500">
                        {formatCurrency(calculations.totalInterest)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">
                        Total Payments
                      </span>
                      <span className="font-medium">
                        {formatCurrency(calculations.totalPayments)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-muted-foreground">
                        Number of Payments
                      </span>
                      <span className="font-medium">
                        {calculations.numberOfPayments}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Breakdown */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Payment Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Principal & Interest</span>
                        <span>{formatCurrency(calculations.monthlyPI)}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500"
                          style={{
                            width: `${
                              (calculations.monthlyPI /
                                calculations.monthlyTotal) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Property Tax</span>
                        <span>{formatCurrency(calculations.monthlyTax)}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500"
                          style={{
                            width: `${
                              (calculations.monthlyTax /
                                calculations.monthlyTotal) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Home Insurance</span>
                        <span>
                          {formatCurrency(calculations.monthlyInsurance)}
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500"
                          style={{
                            width: `${
                              (calculations.monthlyInsurance /
                                calculations.monthlyTotal) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
