"use client";

import { useState, useMemo } from "react";
import { Boxes, Copy, RotateCcw, Info } from "lucide-react";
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

type Shape =
  | "cube"
  | "rectangular-prism"
  | "cylinder"
  | "sphere"
  | "cone"
  | "pyramid"
  | "triangular-prism"
  | "ellipsoid";

interface ShapeConfig {
  label: string;
  icon: string;
  inputs: { label: string; key: string; unit?: string }[];
  formula: string;
  calculate: (values: Record<string, number>) => number;
}

const SHAPES: Record<Shape, ShapeConfig> = {
  cube: {
    label: "Cube",
    icon: "⬜",
    inputs: [{ label: "Side Length", key: "a", unit: "units" }],
    formula: "V = a³",
    calculate: (values) => Math.pow(values.a, 3),
  },
  "rectangular-prism": {
    label: "Rectangular Prism",
    icon: "📦",
    inputs: [
      { label: "Length", key: "l", unit: "units" },
      { label: "Width", key: "w", unit: "units" },
      { label: "Height", key: "h", unit: "units" },
    ],
    formula: "V = l × w × h",
    calculate: (values) => values.l * values.w * values.h,
  },
  cylinder: {
    label: "Cylinder",
    icon: "🪣",
    inputs: [
      { label: "Radius", key: "r", unit: "units" },
      { label: "Height", key: "h", unit: "units" },
    ],
    formula: "V = π × r² × h",
    calculate: (values) => Math.PI * Math.pow(values.r, 2) * values.h,
  },
  sphere: {
    label: "Sphere",
    icon: "⚪",
    inputs: [{ label: "Radius", key: "r", unit: "units" }],
    formula: "V = (4/3) × π × r³",
    calculate: (values) => (4 / 3) * Math.PI * Math.pow(values.r, 3),
  },
  cone: {
    label: "Cone",
    icon: "🎯",
    inputs: [
      { label: "Radius", key: "r", unit: "units" },
      { label: "Height", key: "h", unit: "units" },
    ],
    formula: "V = (1/3) × π × r² × h",
    calculate: (values) => (1 / 3) * Math.PI * Math.pow(values.r, 2) * values.h,
  },
  pyramid: {
    label: "Square Pyramid",
    icon: "🔺",
    inputs: [
      { label: "Base Side", key: "a", unit: "units" },
      { label: "Height", key: "h", unit: "units" },
    ],
    formula: "V = (1/3) × a² × h",
    calculate: (values) => (1 / 3) * Math.pow(values.a, 2) * values.h,
  },
  "triangular-prism": {
    label: "Triangular Prism",
    icon: "🔷",
    inputs: [
      { label: "Base (Triangle Side)", key: "b", unit: "units" },
      { label: "Triangle Height", key: "th", unit: "units" },
      { label: "Prism Height", key: "h", unit: "units" },
    ],
    formula: "V = (1/2) × b × th × h",
    calculate: (values) => (1 / 2) * values.b * values.th * values.h,
  },
  ellipsoid: {
    label: "Ellipsoid",
    icon: "🥚",
    inputs: [
      { label: "Radius a", key: "a", unit: "units" },
      { label: "Radius b", key: "b", unit: "units" },
      { label: "Radius c", key: "c", unit: "units" },
    ],
    formula: "V = (4/3) × π × a × b × c",
    calculate: (values) => (4 / 3) * Math.PI * values.a * values.b * values.c,
  },
};

export function VolumeCalculator() {
  const [selectedShape, setSelectedShape] = useState<Shape>("cube");
  const [values, setValues] = useState<Record<string, string>>({
    a: "",
    l: "",
    w: "",
    h: "",
    r: "",
    b: "",
    th: "",
    c: "",
  });

  const shapeConfig = SHAPES[selectedShape];

  const result = useMemo(() => {
    const numericValues: Record<string, number> = {};
    let hasAllValues = true;

    for (const input of shapeConfig.inputs) {
      const value = parseFloat(values[input.key] || "0");
      if (!values[input.key] || isNaN(value) || value <= 0) {
        hasAllValues = false;
        break;
      }
      numericValues[input.key] = value;
    }

    if (!hasAllValues) {
      return null;
    }

    try {
      return shapeConfig.calculate(numericValues);
    } catch (error) {
      return null;
    }
  }, [selectedShape, values, shapeConfig]);

  const updateValue = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const reset = () => {
    setValues({
      a: "",
      l: "",
      w: "",
      h: "",
      r: "",
      b: "",
      th: "",
      c: "",
    });
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (result === null) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Volume Calculation:
Shape: ${shapeConfig.label}
${shapeConfig.inputs
  .map((input) => `${input.label}: ${values[input.key] || 0} ${input.unit || ""}`)
  .join("\n")}
Volume: ${result.toFixed(6)} cubic units`;
    try {
      await navigator.clipboard.writeText(resultText);
      toast.success("Result copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const formatVolume = (volume: number): string => {
    if (volume < 0.000001) {
      return volume.toExponential(4);
    }
    if (volume < 1) {
      return volume.toFixed(6);
    }
    if (volume < 1000) {
      return volume.toFixed(4);
    }
    if (volume < 1000000) {
      return volume.toFixed(2);
    }
    return volume.toExponential(4);
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Boxes className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Volume Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate the volume of various 3D shapes
            </p>
          </div>

          {/* Shape Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Select Shape</CardTitle>
              <CardDescription>
                Choose a 3D shape to calculate its volume
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={selectedShape} onValueChange={(v) => setSelectedShape(v as Shape)}>
                <TabsList className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 w-full h-auto">
                  {Object.entries(SHAPES).map(([key, config]) => (
                    <TabsTrigger
                      key={key}
                      value={key}
                      className="flex flex-col gap-1 h-auto py-3"
                    >
                      <span className="text-2xl">{config.icon}</span>
                      <span className="text-xs">{config.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>

                {Object.entries(SHAPES).map(([key, config]) => (
                  <TabsContent key={key} value={key} className="mt-6">
                    <div className="space-y-6">
                      {/* Formula */}
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">
                              Formula
                            </p>
                            <p className="text-lg font-mono font-semibold">
                              {config.formula}
                            </p>
                          </div>
                          <Badge variant="outline" className="text-lg">
                            {config.icon}
                          </Badge>
                        </div>
                      </div>

                      {/* Input Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {config.inputs.map((input) => (
                          <div key={input.key}>
                            <Label htmlFor={input.key}>
                              {input.label}
                              {input.unit && (
                                <span className="text-muted-foreground text-xs ml-1">
                                  ({input.unit})
                                </span>
                              )}
                            </Label>
                            <Input
                              id={input.key}
                              type="number"
                              min="0"
                              step="any"
                              value={values[input.key] || ""}
                              onChange={(e) => updateValue(input.key, e.target.value)}
                              placeholder="0"
                              className="mt-1"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button onClick={reset} variant="outline" className="flex-1">
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Reset
                        </Button>
                        {result !== null && (
                          <Button onClick={copyResult} variant="outline" className="flex-1">
                            <Copy className="h-4 w-4 mr-2" />
                            Copy Result
                          </Button>
                        )}
                      </div>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>

          {/* Result */}
          {result !== null && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Calculation Result</CardTitle>
                <CardDescription>Volume of {shapeConfig.label}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {/* Input Summary */}
                  <div className="p-4 bg-background rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">Input Values:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {shapeConfig.inputs.map((input) => (
                        <div key={input.key} className="flex items-center justify-between">
                          <span className="text-sm">{input.label}:</span>
                          <Badge variant="outline">
                            {values[input.key] || 0} {input.unit || ""}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Volume Result */}
                  <div className="p-6 bg-primary/20 rounded-lg border-2 border-primary">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">Volume</p>
                      <p className="text-4xl font-bold text-primary mb-2">
                        {formatVolume(result)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        cubic units
                      </p>
                    </div>
                  </div>

                  {/* Formula Display */}
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Formula Used:</p>
                    <p className="font-mono text-sm">{shapeConfig.formula}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5" />
                About Volume Calculation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Volume</strong> is the amount of space occupied by a 3D object,
                measured in cubic units.
              </p>
              <p>
                <strong>Cube:</strong> All sides are equal. Volume = side³
              </p>
              <p>
                <strong>Rectangular Prism:</strong> Length × Width × Height
              </p>
              <p>
                <strong>Cylinder:</strong> Base area (πr²) × Height
              </p>
              <p>
                <strong>Sphere:</strong> (4/3) × π × radius³
              </p>
              <p>
                <strong>Cone:</strong> (1/3) × Base area × Height
              </p>
              <p>
                <strong>Pyramid:</strong> (1/3) × Base area × Height
              </p>
              <p>
                <strong>Triangular Prism:</strong> (1/2) × Base × Triangle Height × Prism Height
              </p>
              <p>
                <strong>Ellipsoid:</strong> (4/3) × π × a × b × c
              </p>
            </CardContent>
          </Card>

          {/* Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Tips</AlertTitle>
            <AlertDescription>
              Make sure all input values are positive numbers. The calculator will
              automatically compute the volume as you enter values. Results are displayed
              in cubic units based on the unit system you use for inputs (e.g., if you
              enter measurements in meters, the volume will be in cubic meters).
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
