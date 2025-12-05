"use client";

import { useState, useMemo } from "react";
import { Activity, Info } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface BMICategory {
  label: string;
  range: string;
  min: number;
  max: number;
  color: string;
  bgColor: string;
}

const BMI_CATEGORIES: BMICategory[] = [
  {
    label: "Underweight",
    range: "< 18.5",
    min: 0,
    max: 18.5,
    color: "text-blue-500",
    bgColor: "bg-blue-500",
  },
  {
    label: "Normal weight",
    range: "18.5 - 24.9",
    min: 18.5,
    max: 25,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500",
  },
  {
    label: "Overweight",
    range: "25 - 29.9",
    min: 25,
    max: 30,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500",
  },
  {
    label: "Obese Class I",
    range: "30 - 34.9",
    min: 30,
    max: 35,
    color: "text-orange-500",
    bgColor: "bg-orange-500",
  },
  {
    label: "Obese Class II",
    range: "35 - 39.9",
    min: 35,
    max: 40,
    color: "text-red-500",
    bgColor: "bg-red-500",
  },
  {
    label: "Obese Class III",
    range: "≥ 40",
    min: 40,
    max: Infinity,
    color: "text-red-700",
    bgColor: "bg-red-700",
  },
];

export function BMICalculator() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");

  // Metric
  const [weightKg, setWeightKg] = useState("");
  const [heightCm, setHeightCm] = useState("");

  // Imperial
  const [weightLbs, setWeightLbs] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");

  const bmiResult = useMemo(() => {
    let weight: number;
    let heightM: number;

    if (unit === "metric") {
      weight = parseFloat(weightKg);
      heightM = parseFloat(heightCm) / 100;
    } else {
      weight = parseFloat(weightLbs) * 0.453592;
      const totalInches =
        parseFloat(heightFt) * 12 + parseFloat(heightIn || "0");
      heightM = totalInches * 0.0254;
    }

    if (isNaN(weight) || isNaN(heightM) || weight <= 0 || heightM <= 0) {
      return null;
    }

    const bmi = weight / (heightM * heightM);
    const category = BMI_CATEGORIES.find((c) => bmi >= c.min && bmi < c.max);

    // Calculate healthy weight range
    const healthyMin = 18.5 * heightM * heightM;
    const healthyMax = 24.9 * heightM * heightM;

    return {
      bmi: bmi.toFixed(1),
      category,
      healthyMin: healthyMin.toFixed(1),
      healthyMax: healthyMax.toFixed(1),
      heightM,
    };
  }, [unit, weightKg, heightCm, weightLbs, heightFt, heightIn]);

  const bmiPercentage = bmiResult
    ? Math.min((parseFloat(bmiResult.bmi) / 45) * 100, 100)
    : 0;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <Tabs
                value={unit}
                onValueChange={(v) => setUnit(v as "metric" | "imperial")}
              >
                <TabsList className="grid grid-cols-2 w-full mb-6">
                  <TabsTrigger value="metric">Metric (kg/cm)</TabsTrigger>
                  <TabsTrigger value="imperial">Imperial (lbs/ft)</TabsTrigger>
                </TabsList>

                <TabsContent value="metric" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Weight (kg)</Label>
                      <Input
                        type="number"
                        value={weightKg}
                        onChange={(e) => setWeightKg(e.target.value)}
                        placeholder="70"
                        min={0}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Height (cm)</Label>
                      <Input
                        type="number"
                        value={heightCm}
                        onChange={(e) => setHeightCm(e.target.value)}
                        placeholder="175"
                        min={0}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="imperial" className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Weight (lbs)</Label>
                      <Input
                        type="number"
                        value={weightLbs}
                        onChange={(e) => setWeightLbs(e.target.value)}
                        placeholder="154"
                        min={0}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Height (ft)</Label>
                      <Input
                        type="number"
                        value={heightFt}
                        onChange={(e) => setHeightFt(e.target.value)}
                        placeholder="5"
                        min={0}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Height (in)</Label>
                      <Input
                        type="number"
                        value={heightIn}
                        onChange={(e) => setHeightIn(e.target.value)}
                        placeholder="9"
                        min={0}
                        max={11}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Result */}
          {bmiResult && (
            <Card>
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground mb-2">Your BMI</p>
                  <p
                    className={cn(
                      "text-6xl font-bold",
                      bmiResult.category?.color
                    )}
                  >
                    {bmiResult.bmi}
                  </p>
                  <p
                    className={cn(
                      "text-lg font-medium mt-2",
                      bmiResult.category?.color
                    )}
                  >
                    {bmiResult.category?.label}
                  </p>
                </div>

                {/* BMI Scale */}
                <div className="relative h-4 rounded-full overflow-hidden bg-gradient-to-r from-blue-500 via-emerald-500 via-yellow-500 via-orange-500 to-red-500 mb-2">
                  <div
                    className="absolute top-0 w-1 h-full bg-white shadow-lg"
                    style={{ left: `${bmiPercentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>15</span>
                  <span>18.5</span>
                  <span>25</span>
                  <span>30</span>
                  <span>35</span>
                  <span>40+</span>
                </div>

                {/* Healthy Weight Range */}
                <div className="mt-6 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    Healthy weight range for your height
                  </p>
                  <p className="text-lg font-semibold mt-1">
                    {bmiResult.healthyMin} - {bmiResult.healthyMax}{" "}
                    {unit === "metric" ? "kg" : "lbs"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* BMI Categories */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">BMI Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {BMI_CATEGORIES.map((cat) => (
                  <div
                    key={cat.label}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg",
                      bmiResult?.category?.label === cat.label
                        ? `${cat.bgColor}/20`
                        : "bg-muted/50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn("w-3 h-3 rounded-full", cat.bgColor)}
                      />
                      <span className="font-medium">{cat.label}</span>
                    </div>
                    <span className="text-muted-foreground">{cat.range}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p>
                    BMI is a general indicator and doesn't account for muscle
                    mass, bone density, age, or gender. Athletes may have a high
                    BMI due to muscle weight. Consult a healthcare professional
                    for a complete health assessment.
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
