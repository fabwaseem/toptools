"use client";

import { useState } from "react";
import { HardDrive, ArrowLeftRight } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const units = [
  { value: "bytes", label: "Bytes", multiplier: 1 },
  { value: "kb", label: "KB", multiplier: 1024 },
  { value: "mb", label: "MB", multiplier: 1024 * 1024 },
  { value: "gb", label: "GB", multiplier: 1024 * 1024 * 1024 },
  { value: "tb", label: "TB", multiplier: 1024 * 1024 * 1024 * 1024 },
];

export function FileSizeConverter() {
  const [value, setValue] = useState("");
  const [fromUnit, setFromUnit] = useState("mb");
  const [toUnit, setToUnit] = useState("gb");

  const convert = () => {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return "";

    const fromMultiplier = units.find((u) => u.value === fromUnit)?.multiplier || 1;
    const toMultiplier = units.find((u) => u.value === toUnit)?.multiplier || 1;

    const bytes = numValue * fromMultiplier;
    const result = bytes / toMultiplier;

    return result.toFixed(6).replace(/\.?0+$/, "");
  };

  const swap = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <HardDrive className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                File Size Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert between bytes, KB, MB, GB, TB
            </p>
          </div>

          {/* Converter */}
          <Card>
            <CardHeader>
              <CardTitle>Convert File Size</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-end">
                <div className="sm:col-span-2">
                  <Label>From</Label>
                  <Input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Select value={fromUnit} onValueChange={setFromUnit}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((unit) => (
                        <SelectItem key={unit.value} value={unit.value}>
                          {unit.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-center">
                  <Button variant="outline" size="icon" onClick={swap}>
                    <ArrowLeftRight className="h-4 w-4" />
                  </Button>
                </div>
                <div>
                  <Select value={toUnit} onValueChange={setToUnit}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((unit) => (
                        <SelectItem key={unit.value} value={unit.value}>
                          {unit.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {value && (
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold">
                    {convert()} {units.find((u) => u.value === toUnit)?.label}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
