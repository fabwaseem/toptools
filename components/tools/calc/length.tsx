"use client";

import { useState, useMemo } from "react";
import { Ruler, ArrowLeftRight, Copy, RotateCcw } from "lucide-react";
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

type LengthUnit =
  | "millimeter"
  | "centimeter"
  | "meter"
  | "kilometer"
  | "inch"
  | "foot"
  | "yard"
  | "mile"
  | "nautical-mile";

const LENGTH_UNITS: Record<
  LengthUnit,
  { label: string; abbreviation: string; toMeters: number }
> = {
  millimeter: { label: "Millimeter", abbreviation: "mm", toMeters: 0.001 },
  centimeter: { label: "Centimeter", abbreviation: "cm", toMeters: 0.01 },
  meter: { label: "Meter", abbreviation: "m", toMeters: 1 },
  kilometer: { label: "Kilometer", abbreviation: "km", toMeters: 1000 },
  inch: { label: "Inch", abbreviation: "in", toMeters: 0.0254 },
  foot: { label: "Foot", abbreviation: "ft", toMeters: 0.3048 },
  yard: { label: "Yard", abbreviation: "yd", toMeters: 0.9144 },
  mile: { label: "Mile", abbreviation: "mi", toMeters: 1609.344 },
  "nautical-mile": {
    label: "Nautical Mile",
    abbreviation: "nmi",
    toMeters: 1852,
  },
};

export function LengthConverter() {
  const [fromUnit, setFromUnit] = useState<LengthUnit>("meter");
  const [toUnit, setToUnit] = useState<LengthUnit>("foot");
  const [value, setValue] = useState("");

  const result = useMemo(() => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || value === "") {
      return null;
    }

    // Convert to meters first, then to target unit
    const meters = numValue * LENGTH_UNITS[fromUnit].toMeters;
    const result = meters / LENGTH_UNITS[toUnit].toMeters;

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
    setFromUnit("meter");
    setToUnit("foot");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (result === null) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `${value} ${LENGTH_UNITS[fromUnit].abbreviation} = ${result.toFixed(6)} ${LENGTH_UNITS[toUnit].abbreviation}`;
    try {
      await navigator.clipboard.writeText(resultText);
      toast.success("Result copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const quickConvert = (val: string) => {
    setValue(val);
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Ruler className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Length Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert between meters, feet, inches, and more
            </p>
          </div>

          {/* Converter */}
          <Card>
            <CardHeader>
              <CardTitle>Convert Length</CardTitle>
              <CardDescription>
                Enter a value and select units to convert between
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* From Unit */}
              <div className="space-y-2">
                <Label htmlFor="from-unit">From</Label>
                <div className="flex gap-2">
                  <Input
                    id="value"
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="Enter value"
                    className="flex-1"
                  />
                  <Select value={fromUnit} onValueChange={(v) => setFromUnit(v as LengthUnit)}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(LENGTH_UNITS).map(([key, unit]) => (
                        <SelectItem key={key} value={key}>
                          {unit.label} ({unit.abbreviation})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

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
              <div className="space-y-2">
                <Label htmlFor="to-unit">To</Label>
                <div className="flex gap-2">
                  <div className="flex-1 p-3 border rounded-lg bg-muted/50">
                    <div className="text-sm text-muted-foreground mb-1">
                      Result
                    </div>
                    <div className="text-2xl font-bold">
                      {result !== null
                        ? result.toLocaleString("en-US", {
                            maximumFractionDigits: 6,
                            useGrouping: true,
                          })
                        : "—"}
                    </div>
                  </div>
                  <Select value={toUnit} onValueChange={(v) => setToUnit(v as LengthUnit)}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(LENGTH_UNITS).map(([key, unit]) => (
                        <SelectItem key={key} value={key}>
                          {unit.label} ({unit.abbreviation})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Quick Values */}
              <div>
                <Label className="mb-2 block">Quick Values</Label>
                <div className="flex flex-wrap gap-2">
                  {["1", "10", "100", "1000"].map((val) => (
                    <Button
                      key={val}
                      onClick={() => quickConvert(val)}
                      variant="outline"
                      size="sm"
                    >
                      {val}
                    </Button>
                  ))}
                </div>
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
                    Copy Result
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result Card */}
          {result !== null && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Conversion Result</CardTitle>
                <CardDescription>Your length conversion</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">From</p>
                      <p className="text-xl font-bold">
                        {parseFloat(value).toLocaleString("en-US", {
                          maximumFractionDigits: 6,
                        })}{" "}
                        <span className="text-muted-foreground font-normal">
                          {LENGTH_UNITS[fromUnit].abbreviation}
                        </span>
                      </p>
                    </div>
                    <ArrowLeftRight className="h-6 w-6 text-muted-foreground" />
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">To</p>
                      <p className="text-xl font-bold">
                        {result.toLocaleString("en-US", {
                          maximumFractionDigits: 6,
                        })}{" "}
                        <span className="text-muted-foreground font-normal">
                          {LENGTH_UNITS[toUnit].abbreviation}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="p-3 bg-background rounded-lg">
                      <p className="text-muted-foreground mb-1">Full Name</p>
                      <p className="font-medium">
                        {LENGTH_UNITS[fromUnit].label}
                      </p>
                    </div>
                    <div className="p-3 bg-background rounded-lg">
                      <p className="text-muted-foreground mb-1">Full Name</p>
                      <p className="font-medium">
                        {LENGTH_UNITS[toUnit].label}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Common Conversions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5" />
                Common Conversions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <p className="font-medium">Metric to Imperial</p>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>1 meter = 3.28084 feet</li>
                    <li>1 kilometer = 0.621371 miles</li>
                    <li>1 centimeter = 0.393701 inches</li>
                    <li>1 meter = 1.09361 yards</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="font-medium">Imperial to Metric</p>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>1 foot = 0.3048 meters</li>
                    <li>1 mile = 1.60934 kilometers</li>
                    <li>1 inch = 2.54 centimeters</li>
                    <li>1 yard = 0.9144 meters</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Length Conversion</AlertTitle>
            <AlertDescription>
              This converter supports both metric (millimeter, centimeter, meter,
              kilometer) and imperial (inch, foot, yard, mile) units, as well as
              nautical miles. All conversions are based on standard international
              definitions. Use the swap button to quickly reverse the conversion
              direction.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
