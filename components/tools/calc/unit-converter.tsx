"use client";

import { useState, useMemo } from "react";
import { RefreshCw, ArrowRightLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type UnitCategory =
  | "length"
  | "weight"
  | "temperature"
  | "area"
  | "volume"
  | "time"
  | "speed"
  | "data";

interface Unit {
  name: string;
  symbol: string;
  toBase: (value: number) => number;
  fromBase: (value: number) => number;
}

const units: Record<UnitCategory, Unit[]> = {
  length: [
    { name: "Meters", symbol: "m", toBase: (v) => v, fromBase: (v) => v },
    {
      name: "Kilometers",
      symbol: "km",
      toBase: (v) => v * 1000,
      fromBase: (v) => v / 1000,
    },
    {
      name: "Centimeters",
      symbol: "cm",
      toBase: (v) => v / 100,
      fromBase: (v) => v * 100,
    },
    {
      name: "Millimeters",
      symbol: "mm",
      toBase: (v) => v / 1000,
      fromBase: (v) => v * 1000,
    },
    {
      name: "Miles",
      symbol: "mi",
      toBase: (v) => v * 1609.344,
      fromBase: (v) => v / 1609.344,
    },
    {
      name: "Yards",
      symbol: "yd",
      toBase: (v) => v * 0.9144,
      fromBase: (v) => v / 0.9144,
    },
    {
      name: "Feet",
      symbol: "ft",
      toBase: (v) => v * 0.3048,
      fromBase: (v) => v / 0.3048,
    },
    {
      name: "Inches",
      symbol: "in",
      toBase: (v) => v * 0.0254,
      fromBase: (v) => v / 0.0254,
    },
    {
      name: "Nautical Miles",
      symbol: "nmi",
      toBase: (v) => v * 1852,
      fromBase: (v) => v / 1852,
    },
  ],
  weight: [
    { name: "Kilograms", symbol: "kg", toBase: (v) => v, fromBase: (v) => v },
    {
      name: "Grams",
      symbol: "g",
      toBase: (v) => v / 1000,
      fromBase: (v) => v * 1000,
    },
    {
      name: "Milligrams",
      symbol: "mg",
      toBase: (v) => v / 1000000,
      fromBase: (v) => v * 1000000,
    },
    {
      name: "Metric Tons",
      symbol: "t",
      toBase: (v) => v * 1000,
      fromBase: (v) => v / 1000,
    },
    {
      name: "Pounds",
      symbol: "lb",
      toBase: (v) => v * 0.453592,
      fromBase: (v) => v / 0.453592,
    },
    {
      name: "Ounces",
      symbol: "oz",
      toBase: (v) => v * 0.0283495,
      fromBase: (v) => v / 0.0283495,
    },
    {
      name: "Stones",
      symbol: "st",
      toBase: (v) => v * 6.35029,
      fromBase: (v) => v / 6.35029,
    },
  ],
  temperature: [
    { name: "Celsius", symbol: "°C", toBase: (v) => v, fromBase: (v) => v },
    {
      name: "Fahrenheit",
      symbol: "°F",
      toBase: (v) => ((v - 32) * 5) / 9,
      fromBase: (v) => (v * 9) / 5 + 32,
    },
    {
      name: "Kelvin",
      symbol: "K",
      toBase: (v) => v - 273.15,
      fromBase: (v) => v + 273.15,
    },
  ],
  area: [
    {
      name: "Square Meters",
      symbol: "m²",
      toBase: (v) => v,
      fromBase: (v) => v,
    },
    {
      name: "Square Kilometers",
      symbol: "km²",
      toBase: (v) => v * 1000000,
      fromBase: (v) => v / 1000000,
    },
    {
      name: "Square Feet",
      symbol: "ft²",
      toBase: (v) => v * 0.092903,
      fromBase: (v) => v / 0.092903,
    },
    {
      name: "Square Yards",
      symbol: "yd²",
      toBase: (v) => v * 0.836127,
      fromBase: (v) => v / 0.836127,
    },
    {
      name: "Square Miles",
      symbol: "mi²",
      toBase: (v) => v * 2589988.11,
      fromBase: (v) => v / 2589988.11,
    },
    {
      name: "Acres",
      symbol: "ac",
      toBase: (v) => v * 4046.86,
      fromBase: (v) => v / 4046.86,
    },
    {
      name: "Hectares",
      symbol: "ha",
      toBase: (v) => v * 10000,
      fromBase: (v) => v / 10000,
    },
  ],
  volume: [
    { name: "Liters", symbol: "L", toBase: (v) => v, fromBase: (v) => v },
    {
      name: "Milliliters",
      symbol: "mL",
      toBase: (v) => v / 1000,
      fromBase: (v) => v * 1000,
    },
    {
      name: "Cubic Meters",
      symbol: "m³",
      toBase: (v) => v * 1000,
      fromBase: (v) => v / 1000,
    },
    {
      name: "Gallons (US)",
      symbol: "gal",
      toBase: (v) => v * 3.78541,
      fromBase: (v) => v / 3.78541,
    },
    {
      name: "Gallons (UK)",
      symbol: "gal UK",
      toBase: (v) => v * 4.54609,
      fromBase: (v) => v / 4.54609,
    },
    {
      name: "Quarts",
      symbol: "qt",
      toBase: (v) => v * 0.946353,
      fromBase: (v) => v / 0.946353,
    },
    {
      name: "Pints",
      symbol: "pt",
      toBase: (v) => v * 0.473176,
      fromBase: (v) => v / 0.473176,
    },
    {
      name: "Cups",
      symbol: "cup",
      toBase: (v) => v * 0.236588,
      fromBase: (v) => v / 0.236588,
    },
    {
      name: "Fluid Ounces",
      symbol: "fl oz",
      toBase: (v) => v * 0.0295735,
      fromBase: (v) => v / 0.0295735,
    },
  ],
  time: [
    { name: "Seconds", symbol: "s", toBase: (v) => v, fromBase: (v) => v },
    {
      name: "Milliseconds",
      symbol: "ms",
      toBase: (v) => v / 1000,
      fromBase: (v) => v * 1000,
    },
    {
      name: "Minutes",
      symbol: "min",
      toBase: (v) => v * 60,
      fromBase: (v) => v / 60,
    },
    {
      name: "Hours",
      symbol: "hr",
      toBase: (v) => v * 3600,
      fromBase: (v) => v / 3600,
    },
    {
      name: "Days",
      symbol: "d",
      toBase: (v) => v * 86400,
      fromBase: (v) => v / 86400,
    },
    {
      name: "Weeks",
      symbol: "wk",
      toBase: (v) => v * 604800,
      fromBase: (v) => v / 604800,
    },
    {
      name: "Months (avg)",
      symbol: "mo",
      toBase: (v) => v * 2629746,
      fromBase: (v) => v / 2629746,
    },
    {
      name: "Years",
      symbol: "yr",
      toBase: (v) => v * 31556952,
      fromBase: (v) => v / 31556952,
    },
  ],
  speed: [
    {
      name: "Meters per second",
      symbol: "m/s",
      toBase: (v) => v,
      fromBase: (v) => v,
    },
    {
      name: "Kilometers per hour",
      symbol: "km/h",
      toBase: (v) => v / 3.6,
      fromBase: (v) => v * 3.6,
    },
    {
      name: "Miles per hour",
      symbol: "mph",
      toBase: (v) => v * 0.44704,
      fromBase: (v) => v / 0.44704,
    },
    {
      name: "Feet per second",
      symbol: "ft/s",
      toBase: (v) => v * 0.3048,
      fromBase: (v) => v / 0.3048,
    },
    {
      name: "Knots",
      symbol: "kn",
      toBase: (v) => v * 0.514444,
      fromBase: (v) => v / 0.514444,
    },
  ],
  data: [
    { name: "Bytes", symbol: "B", toBase: (v) => v, fromBase: (v) => v },
    {
      name: "Kilobytes",
      symbol: "KB",
      toBase: (v) => v * 1024,
      fromBase: (v) => v / 1024,
    },
    {
      name: "Megabytes",
      symbol: "MB",
      toBase: (v) => v * 1048576,
      fromBase: (v) => v / 1048576,
    },
    {
      name: "Gigabytes",
      symbol: "GB",
      toBase: (v) => v * 1073741824,
      fromBase: (v) => v / 1073741824,
    },
    {
      name: "Terabytes",
      symbol: "TB",
      toBase: (v) => v * 1099511627776,
      fromBase: (v) => v / 1099511627776,
    },
    { name: "Bits", symbol: "b", toBase: (v) => v / 8, fromBase: (v) => v * 8 },
    {
      name: "Kilobits",
      symbol: "Kb",
      toBase: (v) => v * 128,
      fromBase: (v) => v / 128,
    },
    {
      name: "Megabits",
      symbol: "Mb",
      toBase: (v) => v * 131072,
      fromBase: (v) => v / 131072,
    },
  ],
};

const categoryLabels: Record<UnitCategory, string> = {
  length: "Length",
  weight: "Weight",
  temperature: "Temperature",
  area: "Area",
  volume: "Volume",
  time: "Time",
  speed: "Speed",
  data: "Data",
};

export function UnitConverter() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [fromUnit, setFromUnit] = useState(0);
  const [toUnit, setToUnit] = useState(1);
  const [inputValue, setInputValue] = useState("1");

  const currentUnits = units[category];

  const result = useMemo(() => {
    const value = parseFloat(inputValue);
    if (isNaN(value)) return "";

    const baseValue = currentUnits[fromUnit].toBase(value);
    const converted = currentUnits[toUnit].fromBase(baseValue);

    // Format the result nicely
    if (Math.abs(converted) < 0.0001 || Math.abs(converted) >= 1000000) {
      return converted.toExponential(6);
    }
    return converted.toLocaleString(undefined, { maximumFractionDigits: 10 });
  }, [inputValue, fromUnit, toUnit, currentUnits]);

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    if (result) setInputValue(result.toString().replace(/,/g, ""));
  };

  const handleCategoryChange = (newCategory: UnitCategory) => {
    setCategory(newCategory);
    setFromUnit(0);
    setToUnit(1);
    setInputValue("1");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Category Tabs */}
          <Tabs
            value={category}
            onValueChange={(v) => handleCategoryChange(v as UnitCategory)}
          >
            <TabsList className="grid grid-cols-4 lg:grid-cols-8 w-full h-auto">
              {(Object.keys(units) as UnitCategory[]).map((cat) => (
                <TabsTrigger
                  key={cat}
                  value={cat}
                  className="text-xs sm:text-sm py-2"
                >
                  {categoryLabels[cat]}
                </TabsTrigger>
              ))}
            </TabsList>

            {(Object.keys(units) as UnitCategory[]).map((cat) => (
              <TabsContent key={cat} value={cat} className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="grid gap-6 md:grid-cols-[1fr,auto,1fr]">
                      {/* From */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>From</Label>
                          <Select
                            value={fromUnit.toString()}
                            onValueChange={(v) => setFromUnit(parseInt(v))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {currentUnits.map((unit, idx) => (
                                <SelectItem key={idx} value={idx.toString()}>
                                  {unit.name} ({unit.symbol})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Value</Label>
                          <Input
                            type="number"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            className="text-lg font-mono"
                            placeholder="Enter value"
                          />
                        </div>
                      </div>

                      {/* Swap Button */}
                      <div className="flex items-center justify-center">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={swapUnits}
                          className="rounded-full"
                        >
                          <ArrowRightLeft className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* To */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>To</Label>
                          <Select
                            value={toUnit.toString()}
                            onValueChange={(v) => setToUnit(parseInt(v))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {currentUnits.map((unit, idx) => (
                                <SelectItem key={idx} value={idx.toString()}>
                                  {unit.name} ({unit.symbol})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Result</Label>
                          <div className="h-11 flex items-center px-3 rounded-md border bg-muted/50 text-lg font-mono">
                            {result || "—"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Full Conversion Text */}
                    {result && inputValue && (
                      <div className="mt-6 pt-6 border-t text-center">
                        <p className="text-lg">
                          <span className="font-mono font-semibold">
                            {parseFloat(inputValue).toLocaleString()}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            {currentUnits[fromUnit].name}
                          </span>{" "}
                          ={" "}
                          <span className="font-mono font-semibold text-primary">
                            {result}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            {currentUnits[toUnit].name}
                          </span>
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>

          {/* All Conversions */}
          {inputValue && parseFloat(inputValue) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">
                  All {categoryLabels[category]} Conversions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2">
                  {currentUnits.map((unit, idx) => {
                    const value = parseFloat(inputValue);
                    const baseValue = currentUnits[fromUnit].toBase(value);
                    const converted = unit.fromBase(baseValue);
                    const formattedValue =
                      Math.abs(converted) < 0.0001 ||
                      Math.abs(converted) >= 1000000
                        ? converted.toExponential(4)
                        : converted.toLocaleString(undefined, {
                            maximumFractionDigits: 6,
                          });

                    return (
                      <div
                        key={idx}
                        className={`flex items-center justify-between p-3 rounded-lg ${
                          idx === toUnit ? "bg-primary/10" : "bg-muted/50"
                        }`}
                      >
                        <span className="text-sm text-muted-foreground">
                          {unit.name}
                        </span>
                        <span className="font-mono font-medium">
                          {formattedValue} {unit.symbol}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
