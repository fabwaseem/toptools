"use client";

import { useState, useMemo } from "react";
import { Scale, Copy, RotateCcw } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type UnitSystem = "imperial" | "metric";

export function BMICalculator() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("imperial");
  const [weight, setWeight] = useState("");
  const [heightFeet, setHeightFeet] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [heightCm, setHeightCm] = useState("");

  const bmi = useMemo(() => {
    let weightKg = 0;
    let heightM = 0;

    if (unitSystem === "imperial") {
      const weightLbs = parseFloat(weight) || 0;
      const feet = parseFloat(heightFeet) || 0;
      const inches = parseFloat(heightInches) || 0;
      const totalInches = feet * 12 + inches;

      if (weightLbs <= 0 || totalInches <= 0) return null;

      weightKg = weightLbs * 0.453592;
      heightM = totalInches * 0.0254;
    } else {
      const weightKgInput = parseFloat(weight) || 0;
      const heightCmInput = parseFloat(heightCm) || 0;

      if (weightKgInput <= 0 || heightCmInput <= 0) return null;

      weightKg = weightKgInput;
      heightM = heightCmInput / 100;
    }

    if (heightM <= 0) return null;

    const bmiValue = weightKg / (heightM * heightM);
    let category = "";
    let color = "";

    if (bmiValue < 18.5) {
      category = "Underweight";
      color = "bg-blue-500";
    } else if (bmiValue < 25) {
      category = "Normal weight";
      color = "bg-green-500";
    } else if (bmiValue < 30) {
      category = "Overweight";
      color = "bg-yellow-500";
    } else {
      category = "Obese";
      color = "bg-red-500";
    }

    return {
      value: parseFloat(bmiValue.toFixed(1)),
      category,
      color,
    };
  }, [weight, heightFeet, heightInches, heightCm, unitSystem]);

  const reset = () => {
    setWeight("");
    setHeightFeet("");
    setHeightInches("");
    setHeightCm("");
    setUnitSystem("imperial");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!bmi) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `BMI Calculation:
BMI: ${bmi.value}
Category: ${bmi.category}`;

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
              <Scale className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                BMI Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate Body Mass Index
            </p>
          </div>

          {/* Unit System */}
          <Card>
            <CardHeader>
              <CardTitle>Unit System</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs
                value={unitSystem}
                onValueChange={(v) => setUnitSystem(v as UnitSystem)}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="imperial">Imperial (lbs, ft/in)</TabsTrigger>
                  <TabsTrigger value="metric">Metric (kg, cm)</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Body Measurements</CardTitle>
              <CardDescription>Enter your weight and height</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="weight">
                  Weight ({unitSystem === "imperial" ? "lbs" : "kg"})
                </Label>
                <Input
                  id="weight"
                  type="number"
                  min="0"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="0"
                  className="mt-1 text-lg"
                />
              </div>

              {unitSystem === "imperial" ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="height-feet">Height (feet)</Label>
                    <Input
                      id="height-feet"
                      type="number"
                      min="0"
                      max="10"
                      value={heightFeet}
                      onChange={(e) => setHeightFeet(e.target.value)}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="height-inches">Height (inches)</Label>
                    <Input
                      id="height-inches"
                      type="number"
                      min="0"
                      max="11"
                      value={heightInches}
                      onChange={(e) => setHeightInches(e.target.value)}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <Label htmlFor="height-cm">Height (cm)</Label>
                  <Input
                    id="height-cm"
                    type="number"
                    min="0"
                    step="0.1"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
              )}

              <div className="flex gap-2">
                <Button onClick={reset} variant="outline" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                {bmi && (
                  <Button onClick={copyResult} variant="outline" className="flex-1">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {bmi && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>BMI Result</CardTitle>
                <CardDescription>Your Body Mass Index</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">BMI</p>
                    <p className="text-5xl font-bold text-primary">{bmi.value}</p>
                    <Badge className={`mt-2 ${bmi.color}`}>{bmi.category}</Badge>
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">BMI Categories:</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Underweight:</span>
                      <span className="font-mono">&lt; 18.5</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Normal weight:</span>
                      <span className="font-mono">18.5 - 24.9</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Overweight:</span>
                      <span className="font-mono">25 - 29.9</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Obese:</span>
                      <span className="font-mono">≥ 30</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About BMI</AlertTitle>
            <AlertDescription>
              BMI is a screening tool, not a diagnostic of body fatness or health.
              It doesn't account for muscle mass, bone density, or body composition.
              Consult a healthcare professional for personalized health advice.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
