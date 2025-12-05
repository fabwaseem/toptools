"use client";

import { useState, useMemo } from "react";
import { Thermometer, ArrowRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TempUnit = "celsius" | "fahrenheit" | "kelvin" | "rankine";

const UNITS: { value: TempUnit; label: string; symbol: string }[] = [
  { value: "celsius", label: "Celsius", symbol: "°C" },
  { value: "fahrenheit", label: "Fahrenheit", symbol: "°F" },
  { value: "kelvin", label: "Kelvin", symbol: "K" },
  { value: "rankine", label: "Rankine", symbol: "°R" },
];

// Convert everything to Celsius first, then to target
function toCelsius(value: number, from: TempUnit): number {
  switch (from) {
    case "celsius":
      return value;
    case "fahrenheit":
      return (value - 32) * (5 / 9);
    case "kelvin":
      return value - 273.15;
    case "rankine":
      return (value - 491.67) * (5 / 9);
  }
}

function fromCelsius(celsius: number, to: TempUnit): number {
  switch (to) {
    case "celsius":
      return celsius;
    case "fahrenheit":
      return celsius * (9 / 5) + 32;
    case "kelvin":
      return celsius + 273.15;
    case "rankine":
      return (celsius + 273.15) * (9 / 5);
  }
}

function convert(value: number, from: TempUnit, to: TempUnit): number {
  const celsius = toCelsius(value, from);
  return fromCelsius(celsius, to);
}

export function TemperatureConverter() {
  const [value, setValue] = useState("0");
  const [fromUnit, setFromUnit] = useState<TempUnit>("celsius");
  const [toUnit, setToUnit] = useState<TempUnit>("fahrenheit");

  const result = useMemo(() => {
    const num = parseFloat(value);
    if (isNaN(num)) return "";
    return convert(num, fromUnit, toUnit).toFixed(2);
  }, [value, fromUnit, toUnit]);

  const allConversions = useMemo(() => {
    const num = parseFloat(value);
    if (isNaN(num)) return null;

    return UNITS.map((unit) => ({
      ...unit,
      value: convert(num, fromUnit, unit.value).toFixed(2),
    }));
  }, [value, fromUnit]);

  const swapUnits = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  const getSymbol = (unit: TempUnit) =>
    UNITS.find((u) => u.value === unit)?.symbol || "";

  // Temperature reference points
  const referencePoints = [
    { name: "Absolute Zero", celsius: -273.15 },
    { name: "Freezing Point of Water", celsius: 0 },
    { name: "Room Temperature", celsius: 20 },
    { name: "Human Body Temperature", celsius: 37 },
    { name: "Boiling Point of Water", celsius: 100 },
  ];

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Converter */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-4 md:grid-cols-[1fr,auto,1fr]">
                {/* From */}
                <div className="space-y-2">
                  <Label>From</Label>
                  <Select
                    value={fromUnit}
                    onValueChange={(v) => setFromUnit(v as TempUnit)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {UNITS.map((unit) => (
                        <SelectItem key={unit.value} value={unit.value}>
                          {unit.label} ({unit.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="relative">
                    <Input
                      type="number"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      className="text-2xl h-14 pr-12"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {getSymbol(fromUnit)}
                    </span>
                  </div>
                </div>

                {/* Swap Button */}
                <div className="flex items-end justify-center pb-4">
                  <button
                    onClick={swapUnits}
                    className="p-2 rounded-full hover:bg-muted transition-colors"
                  >
                    <ArrowRight className="h-6 w-6" />
                  </button>
                </div>

                {/* To */}
                <div className="space-y-2">
                  <Label>To</Label>
                  <Select
                    value={toUnit}
                    onValueChange={(v) => setToUnit(v as TempUnit)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {UNITS.map((unit) => (
                        <SelectItem key={unit.value} value={unit.value}>
                          {unit.label} ({unit.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="relative">
                    <Input
                      type="text"
                      value={result}
                      readOnly
                      className="text-2xl h-14 pr-12 bg-muted/50"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {getSymbol(toUnit)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* All Conversions */}
          {allConversions && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">All Conversions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  {allConversions.map((conv) => (
                    <div
                      key={conv.value}
                      className={`p-4 rounded-lg ${
                        conv.value === fromUnit
                          ? "bg-primary/10 border-2 border-primary"
                          : "bg-muted"
                      }`}
                    >
                      <div className="text-sm text-muted-foreground">
                        {conv.label}
                      </div>
                      <div className="text-2xl font-bold">
                        {conv.value} {conv.symbol}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reference Points */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Reference Points</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Point</th>
                      {UNITS.map((unit) => (
                        <th key={unit.value} className="text-right py-2">
                          {unit.symbol}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {referencePoints.map((point) => (
                      <tr key={point.name} className="border-b last:border-0">
                        <td className="py-2 font-medium">{point.name}</td>
                        {UNITS.map((unit) => (
                          <td
                            key={unit.value}
                            className="text-right py-2 font-mono"
                          >
                            {convert(
                              point.celsius,
                              "celsius",
                              unit.value
                            ).toFixed(1)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Formulas */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Conversion Formulas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm font-mono">
                <p>°F = °C × (9/5) + 32</p>
                <p>°C = (°F - 32) × (5/9)</p>
                <p>K = °C + 273.15</p>
                <p>°R = (°C + 273.15) × (9/5)</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
