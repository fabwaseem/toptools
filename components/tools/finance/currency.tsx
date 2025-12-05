"use client";

import { useState, useMemo } from "react";
import { DollarSign, ArrowLeftRight, Copy, RotateCcw } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

// Static exchange rates (as of a reference date - in production, use API)
const EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 149.5,
  CNY: 7.24,
  INR: 83.1,
  AUD: 1.52,
  CAD: 1.36,
  CHF: 0.88,
  NZD: 1.66,
  SGD: 1.34,
  HKD: 7.82,
  KRW: 1320.0,
  MXN: 17.1,
  BRL: 4.95,
  ZAR: 18.7,
  RUB: 92.5,
  TRY: 30.2,
};

const CURRENCIES = Object.keys(EXCHANGE_RATES).sort();

export function CurrencyConverter() {
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [amount, setAmount] = useState("");

  const result = useMemo(() => {
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      return null;
    }

    const fromRate = EXCHANGE_RATES[fromCurrency] || 1;
    const toRate = EXCHANGE_RATES[toCurrency] || 1;

    // Convert to USD first, then to target currency
    const usdAmount = numAmount / fromRate;
    const convertedAmount = usdAmount * toRate;

    return {
      amount: numAmount,
      converted: parseFloat(convertedAmount.toFixed(2)),
      rate: parseFloat((toRate / fromRate).toFixed(4)),
    };
  }, [amount, fromCurrency, toCurrency]);

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
    toast.success("Currencies swapped");
  };

  const reset = () => {
    setAmount("");
    setFromCurrency("USD");
    setToCurrency("EUR");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!result) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `${result.amount} ${fromCurrency} = ${result.converted} ${toCurrency}`;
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
              <DollarSign className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Currency Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert between world currencies
            </p>
          </div>

          {/* Converter */}
          <Card>
            <CardHeader>
              <CardTitle>Convert Currency</CardTitle>
              <CardDescription>
                Enter amount and select currencies
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="mt-1 text-lg"
                />
              </div>

              <div>
                <Label htmlFor="from-currency">From</Label>
                <Select value={fromCurrency} onValueChange={setFromCurrency}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((currency) => (
                      <SelectItem key={currency} value={currency}>
                        {currency}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-center">
                <Button
                  onClick={swapCurrencies}
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </Button>
              </div>

              <div>
                <Label htmlFor="to-currency">To</Label>
                <Select value={toCurrency} onValueChange={setToCurrency}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((currency) => (
                      <SelectItem key={currency} value={currency}>
                        {currency}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button onClick={reset} variant="outline" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                {result && (
                  <Button onClick={copyResult} variant="outline" className="flex-1">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {result && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Conversion Result</CardTitle>
                <CardDescription>Your currency conversion</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-background rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">From</p>
                      <p className="text-lg font-medium">{fromCurrency}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-mono font-bold">{result.amount}</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <ArrowLeftRight className="h-6 w-6 text-muted-foreground" />
                </div>

                <div className="p-4 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">To</p>
                      <p className="text-lg font-medium">{toCurrency}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-mono font-bold text-primary">
                        {result.converted}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Exchange Rate</p>
                  <p className="text-lg font-mono">
                    1 {fromCurrency} = {result.rate} {toCurrency}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Note</AlertTitle>
            <AlertDescription>
              Exchange rates are approximate and may not reflect real-time market rates.
              For accurate, up-to-date rates, please use a financial API service.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
