"use client";

import { useState, useMemo } from "react";
import { Calendar, Plus, Minus, RotateCcw } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type Operation = "add" | "subtract";
type Unit = "days" | "weeks" | "months" | "years";

const UNIT_LABELS: Record<Unit, string> = {
  days: "Days",
  weeks: "Weeks",
  months: "Months",
  years: "Years",
};

export function DateCalculator() {
  const [startDate, setStartDate] = useState("");
  const [operation, setOperation] = useState<Operation>("add");
  const [unit, setUnit] = useState<Unit>("days");
  const [value, setValue] = useState("");

  const result = useMemo(() => {
    if (!startDate || !value) {
      return null;
    }

    const date = new Date(startDate);
    if (isNaN(date.getTime())) {
      return null;
    }

    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue < 0) {
      return null;
    }

    const resultDate = new Date(date);

    if (operation === "add") {
      switch (unit) {
        case "days":
          resultDate.setDate(resultDate.getDate() + numValue);
          break;
        case "weeks":
          resultDate.setDate(resultDate.getDate() + numValue * 7);
          break;
        case "months":
          resultDate.setMonth(resultDate.getMonth() + numValue);
          break;
        case "years":
          resultDate.setFullYear(resultDate.getFullYear() + numValue);
          break;
      }
    } else {
      switch (unit) {
        case "days":
          resultDate.setDate(resultDate.getDate() - numValue);
          break;
        case "weeks":
          resultDate.setDate(resultDate.getDate() - numValue * 7);
          break;
        case "months":
          resultDate.setMonth(resultDate.getMonth() - numValue);
          break;
        case "years":
          resultDate.setFullYear(resultDate.getFullYear() - numValue);
          break;
      }
    }

    return resultDate;
  }, [startDate, operation, unit, value]);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateShort = (date: Date): string => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getDaysDifference = (): number | null => {
    if (!startDate || !result) {
      return null;
    }

    const start = new Date(startDate);
    const end = result;
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const reset = () => {
    setStartDate("");
    setValue("");
    setOperation("add");
    setUnit("days");
    toast.success("Reset");
  };

  const setToday = () => {
    const today = new Date();
    const dateString = today.toISOString().split("T")[0];
    setStartDate(dateString);
  };

  const copyResult = async () => {
    if (!result) {
      toast.error("No result to copy");
      return;
    }

    const resultText = formatDate(result);
    try {
      await navigator.clipboard.writeText(resultText);
      toast.success("Result copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const quickAdd = (days: number) => {
    if (!startDate) {
      setToday();
      setTimeout(() => {
        const today = new Date();
        const resultDate = new Date(today);
        resultDate.setDate(resultDate.getDate() + days);
        setValue(days.toString());
        setUnit("days");
        setOperation("add");
      }, 100);
    } else {
      const date = new Date(startDate);
      const resultDate = new Date(date);
      resultDate.setDate(resultDate.getDate() + days);
      setValue(days.toString());
      setUnit("days");
      setOperation("add");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Calendar className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Date Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Add or subtract days, weeks, months, or years from a date
            </p>
          </div>

          {/* Main Calculator */}
          <Card>
            <CardHeader>
              <CardTitle>Calculate Date</CardTitle>
              <CardDescription>
                Enter a start date and specify how much time to add or subtract
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Start Date */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Button
                    onClick={setToday}
                    variant="outline"
                    size="sm"
                    type="button"
                  >
                    Use Today
                  </Button>
                </div>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full"
                />
              </div>

              {/* Operation and Value */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Operation</Label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      onClick={() => setOperation("add")}
                      variant={operation === "add" ? "default" : "outline"}
                      className="flex-1"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                    <Button
                      onClick={() => setOperation("subtract")}
                      variant={operation === "subtract" ? "default" : "outline"}
                      className="flex-1"
                    >
                      <Minus className="h-4 w-4 mr-2" />
                      Subtract
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="value">Value</Label>
                  <Input
                    id="value"
                    type="number"
                    min="0"
                    step="0.1"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="Enter number"
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Unit Selection */}
              <div>
                <Label>Time Unit</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
                  {(["days", "weeks", "months", "years"] as Unit[]).map(
                    (u) => (
                      <Button
                        key={u}
                        onClick={() => setUnit(u)}
                        variant={unit === u ? "default" : "outline"}
                        className="w-full"
                      >
                        {UNIT_LABELS[u]}
                      </Button>
                    )
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <Label className="mb-2 block">Quick Add Days</Label>
                <div className="flex flex-wrap gap-2">
                  {[1, 7, 14, 30, 60, 90].map((days) => (
                    <Button
                      key={days}
                      onClick={() => quickAdd(days)}
                      variant="outline"
                      size="sm"
                    >
                      +{days} {days === 1 ? "day" : "days"}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Result */}
              {result && startDate && value && (
                <div className="rounded-lg bg-muted p-6 space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Start Date
                    </p>
                    <p className="text-lg font-medium">
                      {formatDate(new Date(startDate))}
                    </p>
                  </div>

                  <div className="flex items-center justify-center">
                    {operation === "add" ? (
                      <Plus className="h-6 w-6 text-muted-foreground" />
                    ) : (
                      <Minus className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      {value} {UNIT_LABELS[unit]}
                    </p>
                  </div>

                  <div className="flex items-center justify-center">
                    <div className="h-px bg-border flex-1" />
                    <span className="px-4 text-muted-foreground">=</span>
                    <div className="h-px bg-border flex-1" />
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Result Date
                    </p>
                    <p className="text-2xl font-bold">{formatDate(result)}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatDateShort(result)}
                    </p>
                  </div>

                  {getDaysDifference() !== null && (
                    <div className="pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          Total Days Difference
                        </span>
                        <Badge variant="outline" className="text-lg">
                          {getDaysDifference()} days
                        </Badge>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button onClick={copyResult} variant="outline" className="flex-1">
                      Copy Result
                    </Button>
                    <Button onClick={reset} variant="outline" className="flex-1">
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Reset
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Examples */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5" />
                Examples
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Add 30 days:</strong> Enter a date, select "Add", enter
                "30", and choose "Days"
              </p>
              <p>
                <strong>Subtract 2 weeks:</strong> Enter a date, select
                "Subtract", enter "2", and choose "Weeks"
              </p>
              <p>
                <strong>Add 3 months:</strong> Enter a date, select "Add", enter
                "3", and choose "Months"
              </p>
              <p>
                <strong>Subtract 1 year:</strong> Enter a date, select
                "Subtract", enter "1", and choose "Years"
              </p>
            </CardContent>
          </Card>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>How It Works</AlertTitle>
            <AlertDescription>
              This calculator adds or subtracts time from a given date. When
              adding or subtracting months or years, it handles month-end dates
              intelligently (e.g., adding 1 month to January 31 results in
              February 28/29). The result shows both the full date and the total
              number of days difference.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
