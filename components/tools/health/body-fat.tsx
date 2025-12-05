"use client";

import { useState, useMemo } from "react";
import { Activity, Copy, RotateCcw } from "lucide-react";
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

type Gender = "male" | "female";
type UnitSystem = "imperial" | "metric";

export function BodyFatCalculator() {
  const [gender, setGender] = useState<Gender>("male");
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("imperial");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [heightFeet, setHeightFeet] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [waist, setWaist] = useState("");
  const [neck, setNeck] = useState("");
  const [hip, setHip] = useState("");

  const bodyFat = useMemo(() => {
    const ageNum = parseFloat(age) || 0;
    const weightNum = parseFloat(weight) || 0;
    const waistNum = parseFloat(waist) || 0;
    const neckNum = parseFloat(neck) || 0;
    const hipNum = parseFloat(hip) || 0;

    if (ageNum <= 0 || weightNum <= 0 || waistNum <= 0 || neckNum <= 0) {
      return null;
    }

    let waistCm = waistNum;
    let neckCm = neckNum;
    let hipCm = hipNum;
    let heightCmValue = 0;

    if (unitSystem === "imperial") {
      const feet = parseFloat(heightFeet) || 0;
      const inches = parseFloat(heightInches) || 0;
      heightCmValue = (feet * 12 + inches) * 2.54;
      waistCm = waistNum * 2.54;
      neckCm = neckNum * 2.54;
      if (hipNum > 0) hipCm = hipNum * 2.54;
    } else {
      heightCmValue = parseFloat(heightCm) || 0;
      if (heightCmValue <= 0) return null;
    }

    if (heightCmValue <= 0) return null;

    // US Navy Body Fat Formula
    let bodyFatPercent = 0;
    if (gender === "male") {
      bodyFatPercent =
        495 /
          (1.0324 -
            0.19077 * Math.log10(waistCm - neckCm) +
            0.15456 * Math.log10(heightCmValue)) -
        450;
    } else {
      if (hipCm <= 0) return null;
      bodyFatPercent =
        495 /
          (1.29579 -
            0.35004 * Math.log10(waistCm + hipCm - neckCm) +
            0.221 * Math.log10(heightCmValue)) -
        450;
    }

    if (bodyFatPercent < 0 || bodyFatPercent > 100) return null;

    let category = "";
    let color = "";

    if (gender === "male") {
      if (bodyFatPercent < 6) {
        category = "Essential fat";
        color = "bg-blue-500";
      } else if (bodyFatPercent < 14) {
        category = "Athletic";
        color = "bg-green-500";
      } else if (bodyFatPercent < 18) {
        category = "Fitness";
        color = "bg-green-400";
      } else if (bodyFatPercent < 25) {
        category = "Average";
        color = "bg-yellow-500";
      } else {
        category = "Obese";
        color = "bg-red-500";
      }
    } else {
      if (bodyFatPercent < 16) {
        category = "Essential fat";
        color = "bg-blue-500";
      } else if (bodyFatPercent < 20) {
        category = "Athletic";
        color = "bg-green-500";
      } else if (bodyFatPercent < 25) {
        category = "Fitness";
        color = "bg-green-400";
      } else if (bodyFatPercent < 32) {
        category = "Average";
        color = "bg-yellow-500";
      } else {
        category = "Obese";
        color = "bg-red-500";
      }
    }

    return {
      value: parseFloat(bodyFatPercent.toFixed(1)),
      category,
      color,
    };
  }, [
    gender,
    age,
    weight,
    heightFeet,
    heightInches,
    heightCm,
    waist,
    neck,
    hip,
    unitSystem,
  ]);

  const reset = () => {
    setAge("");
    setWeight("");
    setHeightFeet("");
    setHeightInches("");
    setHeightCm("");
    setWaist("");
    setNeck("");
    setHip("");
    setGender("male");
    setUnitSystem("imperial");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!bodyFat) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Body Fat Calculation:
Body Fat: ${bodyFat.value}%
Category: ${bodyFat.category}`;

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
              <Activity className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Body Fat Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Estimate body fat percentage
            </p>
          </div>

          {/* Gender and Unit */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Gender</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs
                  value={gender}
                  onValueChange={(v) => setGender(v as Gender)}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="male">Male</TabsTrigger>
                    <TabsTrigger value="female">Female</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
            </Card>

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
                    <TabsTrigger value="imperial">Imperial</TabsTrigger>
                    <TabsTrigger value="metric">Metric</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Body Measurements</CardTitle>
              <CardDescription>
                Enter measurements for US Navy body fat formula
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="age">Age (years)</Label>
                <Input
                  id="age"
                  type="number"
                  min="1"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="0"
                  className="mt-1"
                />
              </div>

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
                  className="mt-1"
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

              <div>
                <Label htmlFor="waist">
                  Waist ({unitSystem === "imperial" ? "inches" : "cm"})
                </Label>
                <Input
                  id="waist"
                  type="number"
                  min="0"
                  step="0.1"
                  value={waist}
                  onChange={(e) => setWaist(e.target.value)}
                  placeholder="0"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="neck">
                  Neck ({unitSystem === "imperial" ? "inches" : "cm"})
                </Label>
                <Input
                  id="neck"
                  type="number"
                  min="0"
                  step="0.1"
                  value={neck}
                  onChange={(e) => setNeck(e.target.value)}
                  placeholder="0"
                  className="mt-1"
                />
              </div>

              {gender === "female" && (
                <div>
                  <Label htmlFor="hip">
                    Hip ({unitSystem === "imperial" ? "inches" : "cm"})
                  </Label>
                  <Input
                    id="hip"
                    type="number"
                    min="0"
                    step="0.1"
                    value={hip}
                    onChange={(e) => setHip(e.target.value)}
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
                {bodyFat && (
                  <Button
                    onClick={copyResult}
                    variant="outline"
                    className="flex-1"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {bodyFat && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Body Fat Result</CardTitle>
                <CardDescription>
                  Your estimated body fat percentage
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">
                      Body Fat Percentage
                    </p>
                    <p className="text-5xl font-bold text-primary">
                      {bodyFat.value}%
                    </p>
                    <Badge className={`mt-2 ${bodyFat.color}`}>
                      {bodyFat.category}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Body Fat Calculator</AlertTitle>
            <AlertDescription>
              This calculator uses the US Navy body fat formula, which estimates
              body fat percentage based on measurements. Results are estimates
              and may vary from professional methods like DEXA scans. For
              accurate measurements, consult a healthcare professional.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
