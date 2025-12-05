"use client";

import { useState, useMemo } from "react";
import {
  Droplet,
  Activity,
  Sun,
  Thermometer,
  Info,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very-active";
type Climate = "cool" | "moderate" | "hot" | "very-hot";
type Gender = "male" | "female" | "other";

interface ActivityLevelInfo {
  label: string;
  multiplier: number;
  description: string;
}

const ACTIVITY_LEVELS: Record<ActivityLevel, ActivityLevelInfo> = {
  sedentary: {
    label: "Sedentary",
    multiplier: 1.0,
    description: "Little to no exercise",
  },
  light: {
    label: "Light Activity",
    multiplier: 1.2,
    description: "Light exercise 1-3 days/week",
  },
  moderate: {
    label: "Moderate Activity",
    multiplier: 1.4,
    description: "Moderate exercise 3-5 days/week",
  },
  active: {
    label: "Active",
    multiplier: 1.6,
    description: "Hard exercise 6-7 days/week",
  },
  "very-active": {
    label: "Very Active",
    multiplier: 1.8,
    description: "Very hard exercise, physical job",
  },
};

const CLIMATE_MULTIPLIERS: Record<Climate, number> = {
  cool: 1.0,
  moderate: 1.1,
  hot: 1.2,
  "very-hot": 1.3,
};

const WATER_TIPS = [
  {
    icon: Droplet,
    title: "Start Your Day Right",
    description: "Drink a glass of water first thing in the morning to kickstart hydration",
  },
  {
    icon: Activity,
    title: "Pre-Hydrate Before Exercise",
    description: "Drink 500ml (17oz) 2-3 hours before exercise, then 250ml (8oz) 20-30 minutes before",
  },
  {
    icon: Sun,
    title: "Hot Weather Hydration",
    description: "Increase intake by 20-30% in hot climates or during summer months",
  },
  {
    icon: CheckCircle2,
    title: "Monitor Your Urine",
    description: "Light yellow urine indicates good hydration. Dark yellow means you need more water",
  },
];

export function WaterIntakeCalculator() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [weightKg, setWeightKg] = useState("");
  const [weightLbs, setWeightLbs] = useState("");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>("moderate");
  const [climate, setClimate] = useState<Climate>("moderate");
  const [gender, setGender] = useState<Gender>("other");
  const [age, setAge] = useState("");
  const [isPregnant, setIsPregnant] = useState(false);
  const [isBreastfeeding, setIsBreastfeeding] = useState(false);
  const [currentIntake, setCurrentIntake] = useState("");

  const waterData = useMemo(() => {
    let weight: number;

    if (unit === "metric") {
      weight = parseFloat(weightKg);
    } else {
      weight = parseFloat(weightLbs) * 0.453592; // Convert lbs to kg
    }

    if (isNaN(weight) || weight <= 0) {
      return null;
    }

    // Base calculation: 35ml per kg of body weight (or 0.5oz per lb)
    let baseWater = weight * 35; // ml
    if (unit === "imperial") {
      baseWater = parseFloat(weightLbs) * 0.5 * 29.5735; // Convert oz to ml
    }

    // Activity level adjustment
    const activityMultiplier = ACTIVITY_LEVELS[activityLevel].multiplier;
    let recommendedWater = baseWater * activityMultiplier;

    // Climate adjustment
    const climateMultiplier = CLIMATE_MULTIPLIERS[climate];
    recommendedWater *= climateMultiplier;

    // Gender adjustment (males typically need slightly more)
    if (gender === "male") {
      recommendedWater *= 1.05;
    } else if (gender === "female") {
      recommendedWater *= 0.95;
    }

    // Age adjustment (older adults may need slightly more)
    const ageNum = parseFloat(age);
    if (!isNaN(ageNum) && ageNum >= 65) {
      recommendedWater *= 1.1; // Older adults may need more
    }

    // Pregnancy adjustment
    if (isPregnant) {
      recommendedWater += 300; // Additional 300ml (10oz) per day
    }

    // Breastfeeding adjustment
    if (isBreastfeeding) {
      recommendedWater += 700; // Additional 700ml (24oz) per day
    }

    // Convert to liters and ounces
    const liters = recommendedWater / 1000;
    const ounces = recommendedWater / 29.5735;
    const cups = ounces / 8;

    // Calculate progress if current intake is provided
    const currentIntakeNum = parseFloat(currentIntake);
    let progress = null;
    if (!isNaN(currentIntakeNum) && currentIntakeNum >= 0) {
      const currentInMl = unit === "metric"
        ? currentIntakeNum * 1000
        : currentIntakeNum * 29.5735;
      progress = Math.min((currentInMl / recommendedWater) * 100, 100);
    }

    return {
      recommendedWater,
      liters: liters.toFixed(2),
      ounces: ounces.toFixed(1),
      cups: cups.toFixed(1),
      ml: Math.round(recommendedWater),
      progress,
      currentIntakeNum,
      isAdequate: progress !== null && progress >= 80,
      needsMore: progress !== null && progress < 80,
    };
  }, [
    unit,
    weightKg,
    weightLbs,
    activityLevel,
    climate,
    gender,
    age,
    isPregnant,
    isBreastfeeding,
    currentIntake,
  ]);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Input Card */}
          <Card>
            <CardContent className="p-6">
              <Tabs
                value={unit}
                onValueChange={(v) => setUnit(v as "metric" | "imperial")}
              >
                <TabsList className="grid grid-cols-2 w-full mb-6">
                  <TabsTrigger value="metric">Metric (kg/ml)</TabsTrigger>
                  <TabsTrigger value="imperial">Imperial (lbs/oz)</TabsTrigger>
                </TabsList>

                <TabsContent value="metric" className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Weight (kg)</Label>
                      <Input
                        type="number"
                        value={weightKg}
                        onChange={(e) => setWeightKg(e.target.value)}
                        placeholder="70"
                        min={0}
                        step="0.1"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Age (optional)</Label>
                      <Input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="30"
                        min={0}
                        max={120}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="imperial" className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Weight (lbs)</Label>
                      <Input
                        type="number"
                        value={weightLbs}
                        onChange={(e) => setWeightLbs(e.target.value)}
                        placeholder="154"
                        min={0}
                        step="0.1"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Age (optional)</Label>
                      <Input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="30"
                        min={0}
                        max={120}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Activity Level</Label>
                  <Select
                    value={activityLevel}
                    onValueChange={(v) => setActivityLevel(v as ActivityLevel)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(ACTIVITY_LEVELS).map(([key, info]) => (
                        <SelectItem key={key} value={key}>
                          <div>
                            <div className="font-medium">{info.label}</div>
                            <div className="text-xs text-muted-foreground">
                              {info.description}
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Climate/Environment</Label>
                  <Select
                    value={climate}
                    onValueChange={(v) => setClimate(v as Climate)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cool">Cool/Temperate</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="hot">Hot</SelectItem>
                      <SelectItem value="very-hot">Very Hot/Tropical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Gender (optional)</Label>
                  <Select
                    value={gender}
                    onValueChange={(v) => setGender(v as Gender)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="pregnant" className="cursor-pointer">
                      Pregnant
                    </Label>
                    <Switch
                      id="pregnant"
                      checked={isPregnant}
                      onCheckedChange={setIsPregnant}
                      disabled={isBreastfeeding}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="breastfeeding" className="cursor-pointer">
                      Breastfeeding
                    </Label>
                    <Switch
                      id="breastfeeding"
                      checked={isBreastfeeding}
                      onCheckedChange={setIsBreastfeeding}
                      disabled={isPregnant}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {waterData && (
            <>
              {/* Main Result Card */}
              <Card>
                <CardContent className="p-6">
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cyan-500/10 mb-4">
                      <Droplet className="h-8 w-8 text-cyan-500" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Recommended Daily Water Intake
                    </p>
                    <div className="flex items-baseline justify-center gap-2">
                      <p className="text-5xl sm:text-6xl font-bold text-cyan-600 dark:text-cyan-400">
                        {unit === "metric" ? waterData.liters : waterData.ounces}
                      </p>
                      <p className="text-2xl sm:text-3xl text-muted-foreground">
                        {unit === "metric" ? "L" : "oz"}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-center gap-4 text-sm text-muted-foreground">
                      <span>
                        {unit === "metric"
                          ? `${waterData.ml} ml`
                          : `${waterData.cups} cups`}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {waterData.progress !== null && (
                    <div className="mt-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Today's Progress</span>
                        <span className="text-sm text-muted-foreground">
                          {waterData.progress.toFixed(0)}%
                        </span>
                      </div>
                      <div className="relative h-4 rounded-full overflow-hidden bg-muted">
                        <div
                          className={cn(
                            "absolute top-0 h-full transition-all duration-300 rounded-full",
                            waterData.isAdequate
                              ? "bg-emerald-500"
                              : waterData.needsMore
                              ? "bg-amber-500"
                              : "bg-cyan-500"
                          )}
                          style={{ width: `${waterData.progress}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-center gap-2">
                        {waterData.isAdequate ? (
                          <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Great hydration!</span>
                          </div>
                        ) : waterData.needsMore ? (
                          <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
                            <AlertCircle className="h-4 w-4" />
                            <span>
                              {unit === "metric"
                                ? `Need ${(
                                    parseFloat(waterData.liters) -
                                    parseFloat(currentIntake)
                                  ).toFixed(1)}L more`
                                : `Need ${(
                                    parseFloat(waterData.ounces) -
                                    parseFloat(currentIntake)
                                  ).toFixed(0)}oz more`}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )}

                  {/* Current Intake Input */}
                  <div className="mt-6 pt-6 border-t">
                    <Label className="text-sm font-medium mb-2 block">
                      Track Your Intake Today
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={currentIntake}
                        onChange={(e) => setCurrentIntake(e.target.value)}
                        placeholder={unit === "metric" ? "2.5" : "67"}
                        min={0}
                        step="0.1"
                        className="flex-1"
                      />
                      <span className="flex items-center text-sm text-muted-foreground px-3">
                        {unit === "metric" ? "L" : "oz"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Breakdown Card */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Calculation Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm">Base Water Intake</span>
                      <span className="font-medium">
                        {unit === "metric"
                          ? `${(parseFloat(waterData.liters) / (ACTIVITY_LEVELS[activityLevel].multiplier * CLIMATE_MULTIPLIERS[climate])).toFixed(2)}L`
                          : `${(parseFloat(waterData.ounces) / (ACTIVITY_LEVELS[activityLevel].multiplier * CLIMATE_MULTIPLIERS[climate])).toFixed(1)}oz`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm">
                        Activity Level ({ACTIVITY_LEVELS[activityLevel].label})
                      </span>
                      <Badge variant="outline">
                        +{((ACTIVITY_LEVELS[activityLevel].multiplier - 1) * 100).toFixed(0)}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm">Climate Adjustment</span>
                      <Badge variant="outline">
                        +{((CLIMATE_MULTIPLIERS[climate] - 1) * 100).toFixed(0)}%
                      </Badge>
                    </div>
                    {(isPregnant || isBreastfeeding) && (
                      <div className="flex items-center justify-between p-3 rounded-lg bg-pink-500/10 border border-pink-500/20">
                        <span className="text-sm">
                          {isPregnant ? "Pregnancy" : "Breastfeeding"} Adjustment
                        </span>
                        <Badge className="bg-pink-500/20 text-pink-600 dark:text-pink-400">
                          +{isPregnant ? "300ml" : "700ml"}
                        </Badge>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Hydration Tips */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Hydration Tips
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {WATER_TIPS.map((tip, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-cyan-500/10">
                            <tip.icon className="h-4 w-4 text-cyan-500" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm mb-1">{tip.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {tip.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Disclaimer */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium mb-1">Important Information</p>
                  <p>
                    This calculator provides general recommendations. Individual water
                    needs vary based on health conditions, medications, and other factors.
                    If you have kidney disease, heart failure, or other medical conditions,
                    consult your healthcare provider for personalized recommendations. Signs
                    of overhydration include nausea, headaches, and confusion. Listen to your
                    body and drink when you're thirsty.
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
