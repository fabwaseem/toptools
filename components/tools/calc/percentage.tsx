"use client";

import { useState } from "react";
import { Percent, Calculator } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function PercentageCalculator() {
  // What is X% of Y?
  const [percent1, setPercent1] = useState("");
  const [value1, setValue1] = useState("");

  // X is what % of Y?
  const [part2, setPart2] = useState("");
  const [whole2, setWhole2] = useState("");

  // Percentage change
  const [oldValue, setOldValue] = useState("");
  const [newValue, setNewValue] = useState("");

  // Percentage increase/decrease
  const [baseValue, setBaseValue] = useState("");
  const [percentChange, setPercentChange] = useState("");

  // Calculations
  const result1 =
    percent1 && value1
      ? ((parseFloat(percent1) / 100) * parseFloat(value1)).toFixed(2)
      : null;

  const result2 =
    part2 && whole2 && parseFloat(whole2) !== 0
      ? ((parseFloat(part2) / parseFloat(whole2)) * 100).toFixed(2)
      : null;

  const result3 =
    oldValue && newValue && parseFloat(oldValue) !== 0
      ? (
          ((parseFloat(newValue) - parseFloat(oldValue)) /
            parseFloat(oldValue)) *
          100
        ).toFixed(2)
      : null;

  const result4Increase =
    baseValue && percentChange
      ? (parseFloat(baseValue) * (1 + parseFloat(percentChange) / 100)).toFixed(
          2
        )
      : null;

  const result4Decrease =
    baseValue && percentChange
      ? (parseFloat(baseValue) * (1 - parseFloat(percentChange) / 100)).toFixed(
          2
        )
      : null;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="percent-of">% of Total</TabsTrigger>
              <TabsTrigger value="change">Change</TabsTrigger>
              <TabsTrigger value="adjust">Adjust</TabsTrigger>
            </TabsList>

            {/* What is X% of Y? */}
            <TabsContent value="basic">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">What is X% of Y?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-lg">What is</span>
                    <Input
                      type="number"
                      value={percent1}
                      onChange={(e) => setPercent1(e.target.value)}
                      placeholder="10"
                      className="w-24 text-center font-mono"
                    />
                    <span className="text-lg">% of</span>
                    <Input
                      type="number"
                      value={value1}
                      onChange={(e) => setValue1(e.target.value)}
                      placeholder="200"
                      className="w-32 text-center font-mono"
                    />
                    <span className="text-lg">?</span>
                  </div>

                  {result1 !== null && (
                    <div className="p-6 rounded-lg bg-primary/10 text-center">
                      <p className="text-sm text-muted-foreground mb-1">
                        Answer
                      </p>
                      <p className="text-4xl font-bold font-mono">{result1}</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {percent1}% of {value1} = {result1}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* X is what % of Y? */}
            <TabsContent value="percent-of">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">X is what % of Y?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 flex-wrap">
                    <Input
                      type="number"
                      value={part2}
                      onChange={(e) => setPart2(e.target.value)}
                      placeholder="25"
                      className="w-32 text-center font-mono"
                    />
                    <span className="text-lg">is what % of</span>
                    <Input
                      type="number"
                      value={whole2}
                      onChange={(e) => setWhole2(e.target.value)}
                      placeholder="200"
                      className="w-32 text-center font-mono"
                    />
                    <span className="text-lg">?</span>
                  </div>

                  {result2 !== null && (
                    <div className="p-6 rounded-lg bg-primary/10 text-center">
                      <p className="text-sm text-muted-foreground mb-1">
                        Answer
                      </p>
                      <p className="text-4xl font-bold font-mono">{result2}%</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {part2} is {result2}% of {whole2}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Percentage Change */}
            <TabsContent value="change">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Percentage Change (Increase/Decrease)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Original Value</Label>
                      <Input
                        type="number"
                        value={oldValue}
                        onChange={(e) => setOldValue(e.target.value)}
                        placeholder="100"
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>New Value</Label>
                      <Input
                        type="number"
                        value={newValue}
                        onChange={(e) => setNewValue(e.target.value)}
                        placeholder="150"
                        className="font-mono"
                      />
                    </div>
                  </div>

                  {result3 !== null && (
                    <div className="p-6 rounded-lg bg-primary/10 text-center">
                      <p className="text-sm text-muted-foreground mb-1">
                        Percentage Change
                      </p>
                      <p
                        className={`text-4xl font-bold font-mono ${
                          parseFloat(result3) >= 0
                            ? "text-emerald-500"
                            : "text-red-500"
                        }`}
                      >
                        {parseFloat(result3) >= 0 ? "+" : ""}
                        {result3}%
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        {parseFloat(result3) >= 0 ? "Increase" : "Decrease"}{" "}
                        from {oldValue} to {newValue}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Percentage Adjustment */}
            <TabsContent value="adjust">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Increase/Decrease by Percentage
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Starting Value</Label>
                      <Input
                        type="number"
                        value={baseValue}
                        onChange={(e) => setBaseValue(e.target.value)}
                        placeholder="100"
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Percentage (%)</Label>
                      <Input
                        type="number"
                        value={percentChange}
                        onChange={(e) => setPercentChange(e.target.value)}
                        placeholder="20"
                        className="font-mono"
                      />
                    </div>
                  </div>

                  {result4Increase !== null && result4Decrease !== null && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="p-6 rounded-lg bg-emerald-500/10 text-center">
                        <p className="text-sm text-muted-foreground mb-1">
                          After {percentChange}% Increase
                        </p>
                        <p className="text-3xl font-bold font-mono text-emerald-500">
                          {result4Increase}
                        </p>
                      </div>
                      <div className="p-6 rounded-lg bg-red-500/10 text-center">
                        <p className="text-sm text-muted-foreground mb-1">
                          After {percentChange}% Decrease
                        </p>
                        <p className="text-3xl font-bold font-mono text-red-500">
                          {result4Decrease}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Quick Reference */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Quick Reference
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-sm">X% of Y = (X/100) × Y</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-sm">
                    X is Y% of Z → Y = (X/Z) × 100
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-sm">
                    Change = ((New-Old)/Old) × 100
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-sm">
                    Increase = X × (1 + Y/100)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
