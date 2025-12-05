"use client";

import { useState, useMemo } from "react";
import { Flame, Copy, RotateCcw } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type Gender = "male" | "female";
type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very-active";
type Goal = "maintain" | "lose" | "gain";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  "very-active": 1.9,
};

export function CalorieCalculator() {
  const [gender, setGender] = useState<Gender>("male");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [heightFeet, setHeightFeet] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [unitSystem, setUnitSystem] = useState<"imperial" | "metric">(
    "imperial"
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>("moderate");
  const [goal, setGoal] = useState<Goal>("maintain");
  const [goalWeight, setGoalWeight] = useState("");

  const calories = useMemo(() => {
    const ageNum = parseFloat(age) || 0;
    const weightNum = parseFloat(weight) || 0;
    let heightCmValue = 0;

    if (unitSystem === "imperial") {
      const feet = parseFloat(heightFeet) || 0;
      const inches = parseFloat(heightInches) || 0;
      heightCmValue = (feet * 12 + inches) * 2.54;
      const weightKg = weightNum * 0.453592;
      if (ageNum <= 0 || weightKg <= 0 || heightCmValue <= 0) return null;

      // Mifflin-St Jeor Equation
      let bmr = 0;
      if (gender === "male") {
        bmr = 10 * weightKg + 6.25 * heightCmValue - 5 * ageNum + 5;
      } else {
        bmr = 10 * weightKg + 6.25 * heightCmValue - 5 * ageNum - 161;
      }

      const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel];

      let targetCalories = tdee;
      if (goal === "lose") {
        targetCalories = tdee - 500; // 1 lb per week
      } else if (goal === "gain") {
        targetCalories = tdee + 500; // 1 lb per week
      }

      return {
        bmr: parseFloat(bmr.toFixed(0)),
        tdee: parseFloat(tdee.toFixed(0)),
        targetCalories: parseFloat(targetCalories.toFixed(0)),
        activityLevel,
        goal,
      };
    } else {
      heightCmValue = parseFloat(heightCm) || 0;
      if (ageNum <= 0 || weightNum <= 0 || heightCmValue <= 0) return null;

      let bmr = 0;
      if (gender === "male") {
        bmr = 10 * weightNum + 6.25 * heightCmValue - 5 * ageNum + 5;
      } else {
        bmr = 10 * weightNum + 6.25 * heightCmValue - 5 * ageNum - 161;
      }

      const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel];

      let targetCalories = tdee;
      if (goal === "lose") {
        targetCalories = tdee - 500;
      } else if (goal === "gain") {
        targetCalories = tdee + 500;
      }

      return {
        bmr: parseFloat(bmr.toFixed(0)),
        tdee: parseFloat(tdee.toFixed(0)),
        targetCalories: parseFloat(targetCalories.toFixed(0)),
        activityLevel,
        goal,
      };
    }
  }, [
    gender,
    age,
    weight,
    heightFeet,
    heightInches,
    heightCm,
    unitSystem,
    activityLevel,
    goal,
  ]);

  const reset = () => {
    setAge("");
    setWeight("");
    setHeightFeet("");
    setHeightInches("");
    setHeightCm("");
    setGender("male");
    setUnitSystem("imperial");
    setActivityLevel("moderate");
    setGoal("maintain");
    setGoalWeight("");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!calories) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Calorie Calculation:
BMR: ${calories.bmr} calories/day
TDEE: ${calories.tdee} calories/day
Target: ${calories.targetCalories} calories/day`;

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
              <Flame className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Calorie Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate daily calorie needs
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
                  onValueChange={(v) =>
                    setUnitSystem(v as "imperial" | "metric")
                  }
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
              <CardTitle>Body Information</CardTitle>
              <CardDescription>Enter your body measurements</CardDescription>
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
                <Label>Activity Level</Label>
                <Tabs
                  value={activityLevel}
                  onValueChange={(v) => setActivityLevel(v as ActivityLevel)}
                >
                  <TabsList className="grid w-full grid-cols-5 h-auto">
                    <TabsTrigger value="sedentary" className="text-xs py-2">
                      Sedentary
                    </TabsTrigger>
                    <TabsTrigger value="light" className="text-xs py-2">
                      Light
                    </TabsTrigger>
                    <TabsTrigger value="moderate" className="text-xs py-2">
                      Moderate
                    </TabsTrigger>
                    <TabsTrigger value="active" className="text-xs py-2">
                      Active
                    </TabsTrigger>
                    <TabsTrigger value="very-active" className="text-xs py-2">
                      Very Active
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <p className="text-xs text-muted-foreground mt-1">
                  {activityLevel === "sedentary" && "Little to no exercise"}
                  {activityLevel === "light" && "Light exercise 1-3 days/week"}
                  {activityLevel === "moderate" &&
                    "Moderate exercise 3-5 days/week"}
                  {activityLevel === "active" && "Hard exercise 6-7 days/week"}
                  {activityLevel === "very-active" &&
                    "Very hard exercise, physical job"}
                </p>
              </div>

              <div>
                <Label>Goal</Label>
                <Tabs value={goal} onValueChange={(v) => setGoal(v as Goal)}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="lose">Lose Weight</TabsTrigger>
                    <TabsTrigger value="maintain">Maintain</TabsTrigger>
                    <TabsTrigger value="gain">Gain Weight</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="flex gap-2">
                <Button onClick={reset} variant="outline" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                {calories && (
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
          {calories && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Calorie Calculation Result</CardTitle>
                <CardDescription>Your daily calorie needs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">BMR</p>
                    <p className="text-xl font-bold">{calories.bmr}</p>
                    <p className="text-xs text-muted-foreground">
                      calories/day
                    </p>
                  </div>
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground">TDEE</p>
                    <p className="text-xl font-bold">{calories.tdee}</p>
                    <p className="text-xs text-muted-foreground">
                      calories/day
                    </p>
                  </div>
                </div>

                <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">
                      Target Daily Calories (
                      {goal === "lose"
                        ? "Weight Loss"
                        : goal === "gain"
                        ? "Weight Gain"
                        : "Maintenance"}
                      )
                    </p>
                    <p className="text-4xl font-bold text-primary">
                      {calories.targetCalories}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      calories/day
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Calorie Calculator</AlertTitle>
            <AlertDescription>
              BMR (Basal Metabolic Rate) is calories burned at rest. TDEE (Total
              Daily Energy Expenditure) includes activity. Calculations use the
              Mifflin-St Jeor equation. For weight loss, aim for 500-1000
              calorie deficit per day (1-2 lbs/week). Consult a healthcare
              professional for personalized nutrition advice.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
