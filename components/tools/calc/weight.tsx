"use client";

import { useState, useMemo } from "react";
import { Scale, ArrowLeftRight, Copy, RotateCcw } from "lucide-react";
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

type WeightUnit =
  | "kg"
  | "g"
  | "mg"
  | "lb"
  | "oz"
  | "st"
  | "t"
  | "ct"
  | "gr";

interface UnitInfo {
  label: string;
  fullName: string;
  toKilograms: number; // Conversion factor to kilograms
}

const UNITS: Record<WeightUnit, UnitInfo> = {
  kg: { label: "kg", fullName: "Kilogram", toKilograms: 1 },
  g: { label: "g", fullName: "Gram", toKilograms: 0.001 },
  mg: { label: "mg", fullName: "Milligram", toKilograms: 0.000001 },
  lb: { label: "lb", fullName: "Pound", toKilograms: 0.453592 },
  oz: { label: "oz", fullName: "Ounce", toKilograms: 0.0283495 },
  st: { label: "st", fullName: "Stone", toKilograms: 6.35029 },
  t: { label: "t", fullName: "Metric Ton", toKilograms: 1000 },
  ct: { label: "ct", fullName: "Carat", toKilograms: 0.0002 },
  gr: { label: "gr", fullName: "Grain", toKilograms: 0.0000647989 },
};

const QUICK_VALUES: Record<WeightUnit, number[]> = {
  kg: [1, 5, 10, 50, 100],
  g: [100, 500, 1000, 5000, 10000],
  mg: [1000, 5000, 10000, 50000, 100000],
  lb: [1, 5, 10, 50, 100],
  oz: [1, 5, 10, 16, 32],
  st: [1, 5, 10, 14, 28],
  t: [1, 2, 5, 10, 20],
  ct: [100, 500, 1000, 5000, 10000],
  gr: [100, 500, 1000, 5000, 10000],
};

export function WeightConverter() {
  const [fromUnit, setFromUnit] = useState<WeightUnit>("kg");
  const [toUnit, setToUnit] = useState<WeightUnit>("lb");
  const [value, setValue] = useState("");

  const result = useMemo(() => {
    const numValue = parseFloat(value);
    if (!value || isNaN(numValue)) {
      return null;
    }

    // Convert to kilograms first, then to target unit
    const kilograms = numValue * UNITS[fromUnit].toKilograms;
    const result = kilograms / UNITS[toUnit].toKilograms;

    return result;
  }, [value, fromUnit, toUnit]);

  const swapUnits = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
    toast.success("Units swapped");
  };

  const reset = () => {
    setValue("");
    setFromUnit("kg");
    setToUnit("lb");
    toast.success("Reset");
  };

  const setQuickValue = (quickValue: number) => {
    setValue(quickValue.toString());
  };

  const copyResult = async () => {
    if (result === null) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `${value} ${UNITS[fromUnit].label} = ${result.toFixed(6)} ${UNITS[toUnit].label}`;
    try {
      await navigator.clipboard.writeText(resultText);
      toast.success("Result copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const formatResult = (result: number): string => {
    if (result === 0) return "0";
    if (Math.abs(result) < 0.000001) {
      return result.toExponential(4);
    }
    if (Math.abs(result) < 0.01) {
      return result.toFixed(8);
    }
    if (Math.abs(result) < 1) {
      return result.toFixed(6);
    }
    if (Math.abs(result) < 1000) {
      return result.toFixed(4);
    }
    if (Math.abs(result) < 1000000) {
      return result.toFixed(2);
    }
    return result.toExponential(4);
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Scale className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Weight Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert between kilograms, pounds, ounces, and more
            </p>
          </div>

          {/* Converter */}
          <Card>
            <CardHeader>
              <CardTitle>Convert Weight</CardTitle>
              <CardDescription>
                Enter a value and select units to convert between
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* From Unit */}
              <div>
                <Label htmlFor="from-unit">From</Label>
                <Select value={fromUnit} onValueChange={(v) => setFromUnit(v as WeightUnit)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(UNITS).map(([key, unit]) => (
                      <SelectItem key={key} value={key}>
                        {unit.fullName} ({unit.label})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Value Input */}
              <div>
                <Label htmlFor="value">Value</Label>
                <Input
                  id="value"
                  type="number"
                  step="any"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Enter weight"
                  className="mt-1 text-lg"
                />
                {value && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {UNITS[fromUnit].fullName}
                  </p>
                )}
              </div>

              {/* Quick Values */}
              {value && (
                <div>
                  <Label className="mb-2 block">Quick Values</Label>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_VALUES[fromUnit].map((quickValue) => (
                      <Button
                        key={quickValue}
                        onClick={() => setQuickValue(quickValue)}
                        variant="outline"
                        size="sm"
                      >
                        {quickValue} {UNITS[fromUnit].label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Swap Button */}
              <div className="flex justify-center">
                <Button
                  onClick={swapUnits}
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </Button>
              </div>

              {/* To Unit */}
              <div>
                <Label htmlFor="to-unit">To</Label>
                <Select value={toUnit} onValueChange={(v) => setToUnit(v as WeightUnit)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(UNITS).map(([key, unit]) => (
                      <SelectItem key={key} value={key}>
                        {unit.fullName} ({unit.label})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button onClick={reset} variant="outline" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                {result !== null && (
                  <Button onClick={copyResult} variant="outline" className="flex-1">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {result !== null && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Conversion Result</CardTitle>
                <CardDescription>Your weight conversion</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  {/* From */}
                  <div className="p-4 bg-background rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">From</p>
                        <p className="text-lg font-medium">
                          {UNITS[fromUnit].fullName}
                        </p>
                        <Badge variant="outline" className="mt-1">
                          {UNITS[fromUnit].label}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-mono font-bold">{value}</p>
                      </div>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex justify-center">
                    <ArrowLeftRight className="h-6 w-6 text-muted-foreground" />
                  </div>

                  {/* To */}
                  <div className="p-4 bg-primary/20 rounded-lg border-2 border-primary">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">To</p>
                        <p className="text-lg font-medium">
                          {UNITS[toUnit].fullName}
                        </p>
                        <Badge variant="outline" className="mt-1">
                          {UNITS[toUnit].label}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-mono font-bold text-primary">
                          {formatResult(result)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Conversion Details */}
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">
                      Conversion Details
                    </p>
                    <div className="space-y-1 text-sm">
                      <p>
                        <strong>1 {UNITS[fromUnit].label}</strong> ={" "}
                        {(UNITS[fromUnit].toKilograms / UNITS[toUnit].toKilograms).toFixed(6)}{" "}
                        {UNITS[toUnit].label}
                      </p>
                      <p>
                        <strong>1 {UNITS[toUnit].label}</strong> ={" "}
                        {(UNITS[toUnit].toKilograms / UNITS[fromUnit].toKilograms).toFixed(6)}{" "}
                        {UNITS[fromUnit].label}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reference Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Unit Reference</CardTitle>
              <CardDescription>
                Common weight conversions and equivalents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-3 border rounded-lg">
                  <p className="font-medium text-sm mb-1">Metric System</p>
                  <p className="text-xs text-muted-foreground">
                    1 kg = 1,000 g = 1,000,000 mg
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    1 t = 1,000 kg
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="font-medium text-sm mb-1">Imperial System</p>
                  <p className="text-xs text-muted-foreground">
                    1 lb = 16 oz
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    1 st = 14 lb
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="font-medium text-sm mb-1">Common Conversions</p>
                  <p className="text-xs text-muted-foreground">
                    1 kg ≈ 2.20462 lb
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    1 lb ≈ 0.453592 kg
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="font-medium text-sm mb-1">Jewelry</p>
                  <p className="text-xs text-muted-foreground">
                    1 ct = 0.2 g
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    1 oz = 141.748 ct
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="font-medium text-sm mb-1">Precision</p>
                  <p className="text-xs text-muted-foreground">
                    1 g = 15.4324 gr
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    1 oz = 437.5 gr
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="font-medium text-sm mb-1">Large Weights</p>
                  <p className="text-xs text-muted-foreground">
                    1 t = 1,000 kg = 2,204.62 lb
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    1 st = 6.35029 kg
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Weight Conversion</AlertTitle>
            <AlertDescription>
              This converter supports both metric (kg, g, mg, t) and imperial
              (lb, oz, st) weight units, as well as specialized units like carats
              (ct) for gemstones and grains (gr) for precision measurements. All
              conversions are based on standard international definitions.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
