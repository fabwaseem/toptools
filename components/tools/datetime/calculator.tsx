"use client";

import { useState } from "react";
import { Calendar, Plus, Minus } from "lucide-react";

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

export function DateCalculator() {
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [operation, setOperation] = useState<"add" | "subtract">("add");
  const [value, setValue] = useState("1");
  const [unit, setUnit] = useState<"days" | "weeks" | "months" | "years">("days");
  const [result, setResult] = useState("");

  const calculate = () => {
    const date = new Date(startDate);
    const numValue = parseInt(value) || 0;

    if (operation === "add") {
      if (unit === "days") date.setDate(date.getDate() + numValue);
      else if (unit === "weeks") date.setDate(date.getDate() + numValue * 7);
      else if (unit === "months") date.setMonth(date.getMonth() + numValue);
      else if (unit === "years") date.setFullYear(date.getFullYear() + numValue);
    } else {
      if (unit === "days") date.setDate(date.getDate() - numValue);
      else if (unit === "weeks") date.setDate(date.getDate() - numValue * 7);
      else if (unit === "months") date.setMonth(date.getMonth() - numValue);
      else if (unit === "years") date.setFullYear(date.getFullYear() - numValue);
    }

    setResult(date.toLocaleDateString());
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Calendar className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Date Calculator</h1>
            </div>
            <p className="text-muted-foreground mt-2">Add/subtract days, weeks, months from dates</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Calculate Date</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Operation</Label>
                  <Select value={operation} onValueChange={(v) => setOperation(v as any)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="add">Add</SelectItem>
                      <SelectItem value="subtract">Subtract</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Value</Label>
                  <Input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <Select value={unit} onValueChange={(v) => setUnit(v as any)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="days">Days</SelectItem>
                      <SelectItem value="weeks">Weeks</SelectItem>
                      <SelectItem value="months">Months</SelectItem>
                      <SelectItem value="years">Years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={calculate} className="w-full">
                Calculate
              </Button>

              {result && (
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Result</p>
                  <p className="text-2xl font-bold">{result}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
