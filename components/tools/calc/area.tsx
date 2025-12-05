"use client";

import { Circle, Info, Square, Triangle } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ShapeType =
  | "square"
  | "rectangle"
  | "circle"
  | "triangle"
  | "trapezoid"
  | "parallelogram"
  | "ellipse"
  | "polygon";

export function AreaCalculator() {
  const [activeShape, setActiveShape] = useState<ShapeType>("square");

  // Square
  const [squareSide, setSquareSide] = useState("");

  // Rectangle
  const [rectLength, setRectLength] = useState("");
  const [rectWidth, setRectWidth] = useState("");

  // Circle
  const [circleRadius, setCircleRadius] = useState("");

  // Triangle
  const [triangleBase, setTriangleBase] = useState("");
  const [triangleHeight, setTriangleHeight] = useState("");

  // Trapezoid
  const [trapBase1, setTrapBase1] = useState("");
  const [trapBase2, setTrapBase2] = useState("");
  const [trapHeight, setTrapHeight] = useState("");

  // Parallelogram
  const [paraBase, setParaBase] = useState("");
  const [paraHeight, setParaHeight] = useState("");

  // Ellipse
  const [ellipseA, setEllipseA] = useState("");
  const [ellipseB, setEllipseB] = useState("");

  // Regular Polygon
  const [polygonSides, setPolygonSides] = useState("");
  const [polygonSideLength, setPolygonSideLength] = useState("");

  const calculations = useMemo(() => {
    const results: Record<
      ShapeType,
      { area: number | null; formula: string; unit: string }
    > = {
      square: {
        area: squareSide ? parseFloat(squareSide) ** 2 : null,
        formula: "Area = side²",
        unit: "units²",
      },
      rectangle: {
        area:
          rectLength && rectWidth
            ? parseFloat(rectLength) * parseFloat(rectWidth)
            : null,
        formula: "Area = length × width",
        unit: "units²",
      },
      circle: {
        area: circleRadius ? Math.PI * parseFloat(circleRadius) ** 2 : null,
        formula: "Area = π × radius²",
        unit: "units²",
      },
      triangle: {
        area:
          triangleBase && triangleHeight
            ? (parseFloat(triangleBase) * parseFloat(triangleHeight)) / 2
            : null,
        formula: "Area = (base × height) / 2",
        unit: "units²",
      },
      trapezoid: {
        area:
          trapBase1 && trapBase2 && trapHeight
            ? ((parseFloat(trapBase1) + parseFloat(trapBase2)) / 2) *
              parseFloat(trapHeight)
            : null,
        formula: "Area = ((base₁ + base₂) / 2) × height",
        unit: "units²",
      },
      parallelogram: {
        area:
          paraBase && paraHeight
            ? parseFloat(paraBase) * parseFloat(paraHeight)
            : null,
        formula: "Area = base × height",
        unit: "units²",
      },
      ellipse: {
        area:
          ellipseA && ellipseB
            ? Math.PI * parseFloat(ellipseA) * parseFloat(ellipseB)
            : null,
        formula: "Area = π × a × b",
        unit: "units²",
      },
      polygon: {
        area:
          polygonSides && polygonSideLength
            ? (parseFloat(polygonSides) * parseFloat(polygonSideLength) ** 2) /
              (4 * Math.tan(Math.PI / parseFloat(polygonSides)))
            : null,
        formula: "Area = (n × s²) / (4 × tan(π/n))",
        unit: "units²",
      },
    };

    return results[activeShape];
  }, [
    activeShape,
    squareSide,
    rectLength,
    rectWidth,
    circleRadius,
    triangleBase,
    triangleHeight,
    trapBase1,
    trapBase2,
    trapHeight,
    paraBase,
    paraHeight,
    ellipseA,
    ellipseB,
    polygonSides,
    polygonSideLength,
  ]);

  const clearAll = () => {
    setSquareSide("");
    setRectLength("");
    setRectWidth("");
    setCircleRadius("");
    setTriangleBase("");
    setTriangleHeight("");
    setTrapBase1("");
    setTrapBase2("");
    setTrapHeight("");
    setParaBase("");
    setParaHeight("");
    setEllipseA("");
    setEllipseB("");
    setPolygonSides("");
    setPolygonSideLength("");
    toast.success("All fields cleared");
  };

  const copyResult = async () => {
    if (calculations.area === null) {
      toast.error("No result to copy");
      return;
    }

    const result = `${calculations.area.toFixed(2)} ${calculations.unit}`;
    try {
      await navigator.clipboard.writeText(result);
      toast.success("Result copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Square className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Area Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate the area of various geometric shapes
            </p>
          </div>

          {/* Shape Selection Tabs */}
          <Tabs
            value={activeShape}
            onValueChange={(v) => setActiveShape(v as ShapeType)}
          >
            <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
              <TabsTrigger
                value="square"
                className="flex items-center gap-1 text-xs"
              >
                <Square className="h-3 w-3" /> Square
              </TabsTrigger>
              <TabsTrigger
                value="rectangle"
                className="flex items-center gap-1 text-xs"
              >
                <Square className="h-3 w-3 rotate-45" /> Rect
              </TabsTrigger>
              <TabsTrigger
                value="circle"
                className="flex items-center gap-1 text-xs"
              >
                <Circle className="h-3 w-3" /> Circle
              </TabsTrigger>
              <TabsTrigger
                value="triangle"
                className="flex items-center gap-1 text-xs"
              >
                <Triangle className="h-3 w-3" /> Triangle
              </TabsTrigger>
              <TabsTrigger value="trapezoid" className="text-xs">
                Trapezoid
              </TabsTrigger>
              <TabsTrigger value="parallelogram" className="text-xs">
                Parallelogram
              </TabsTrigger>
              <TabsTrigger value="ellipse" className="text-xs">
                Ellipse
              </TabsTrigger>
              <TabsTrigger value="polygon" className="text-xs">
                Polygon
              </TabsTrigger>
            </TabsList>

            {/* Square */}
            <TabsContent value="square" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Square Area Calculator</CardTitle>
                  <CardDescription>
                    Calculate the area of a square using its side length
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="square-side">Side Length</Label>
                    <Input
                      id="square-side"
                      type="number"
                      value={squareSide}
                      onChange={(e) => setSquareSide(e.target.value)}
                      placeholder="Enter side length"
                      className="mt-2"
                    />
                  </div>

                  {calculations.area !== null && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Area</p>
                          <p className="text-2xl font-bold">
                            {calculations.area.toFixed(2)} {calculations.unit}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {calculations.formula}
                          </p>
                        </div>
                        <Button
                          onClick={copyResult}
                          variant="outline"
                          size="sm"
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Rectangle */}
            <TabsContent value="rectangle" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Rectangle Area Calculator</CardTitle>
                  <CardDescription>
                    Calculate the area of a rectangle using length and width
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="rect-length">Length</Label>
                      <Input
                        id="rect-length"
                        type="number"
                        value={rectLength}
                        onChange={(e) => setRectLength(e.target.value)}
                        placeholder="Enter length"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="rect-width">Width</Label>
                      <Input
                        id="rect-width"
                        type="number"
                        value={rectWidth}
                        onChange={(e) => setRectWidth(e.target.value)}
                        placeholder="Enter width"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {calculations.area !== null && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Area</p>
                          <p className="text-2xl font-bold">
                            {calculations.area.toFixed(2)} {calculations.unit}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {calculations.formula}
                          </p>
                        </div>
                        <Button
                          onClick={copyResult}
                          variant="outline"
                          size="sm"
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Circle */}
            <TabsContent value="circle" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Circle Area Calculator</CardTitle>
                  <CardDescription>
                    Calculate the area of a circle using its radius
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="circle-radius">Radius</Label>
                    <Input
                      id="circle-radius"
                      type="number"
                      value={circleRadius}
                      onChange={(e) => setCircleRadius(e.target.value)}
                      placeholder="Enter radius"
                      className="mt-1"
                    />
                  </div>

                  {calculations.area !== null && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Area</p>
                          <p className="text-2xl font-bold">
                            {calculations.area.toFixed(2)} {calculations.unit}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {calculations.formula} (π ≈ {Math.PI.toFixed(4)})
                          </p>
                        </div>
                        <Button
                          onClick={copyResult}
                          variant="outline"
                          size="sm"
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Triangle */}
            <TabsContent value="triangle" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Triangle Area Calculator</CardTitle>
                  <CardDescription>
                    Calculate the area of a triangle using base and height
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="triangle-base">Base</Label>
                      <Input
                        id="triangle-base"
                        type="number"
                        value={triangleBase}
                        onChange={(e) => setTriangleBase(e.target.value)}
                        placeholder="Enter base"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="triangle-height">Height</Label>
                      <Input
                        id="triangle-height"
                        type="number"
                        value={triangleHeight}
                        onChange={(e) => setTriangleHeight(e.target.value)}
                        placeholder="Enter height"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {calculations.area !== null && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Area</p>
                          <p className="text-2xl font-bold">
                            {calculations.area.toFixed(2)} {calculations.unit}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {calculations.formula}
                          </p>
                        </div>
                        <Button
                          onClick={copyResult}
                          variant="outline"
                          size="sm"
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Trapezoid */}
            <TabsContent value="trapezoid" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Trapezoid Area Calculator</CardTitle>
                  <CardDescription>
                    Calculate the area of a trapezoid using two bases and height
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="trap-base1">Base 1</Label>
                      <Input
                        id="trap-base1"
                        type="number"
                        value={trapBase1}
                        onChange={(e) => setTrapBase1(e.target.value)}
                        placeholder="Enter base 1"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="trap-base2">Base 2</Label>
                      <Input
                        id="trap-base2"
                        type="number"
                        value={trapBase2}
                        onChange={(e) => setTrapBase2(e.target.value)}
                        placeholder="Enter base 2"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="trap-height">Height</Label>
                      <Input
                        id="trap-height"
                        type="number"
                        value={trapHeight}
                        onChange={(e) => setTrapHeight(e.target.value)}
                        placeholder="Enter height"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {calculations.area !== null && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Area</p>
                          <p className="text-2xl font-bold">
                            {calculations.area.toFixed(2)} {calculations.unit}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {calculations.formula}
                          </p>
                        </div>
                        <Button
                          onClick={copyResult}
                          variant="outline"
                          size="sm"
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Parallelogram */}
            <TabsContent value="parallelogram" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Parallelogram Area Calculator</CardTitle>
                  <CardDescription>
                    Calculate the area of a parallelogram using base and height
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="para-base">Base</Label>
                      <Input
                        id="para-base"
                        type="number"
                        value={paraBase}
                        onChange={(e) => setParaBase(e.target.value)}
                        placeholder="Enter base"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="para-height">Height</Label>
                      <Input
                        id="para-height"
                        type="number"
                        value={paraHeight}
                        onChange={(e) => setParaHeight(e.target.value)}
                        placeholder="Enter height"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {calculations.area !== null && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Area</p>
                          <p className="text-2xl font-bold">
                            {calculations.area.toFixed(2)} {calculations.unit}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {calculations.formula}
                          </p>
                        </div>
                        <Button
                          onClick={copyResult}
                          variant="outline"
                          size="sm"
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Ellipse */}
            <TabsContent value="ellipse" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Ellipse Area Calculator</CardTitle>
                  <CardDescription>
                    Calculate the area of an ellipse using semi-major and
                    semi-minor axes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="ellipse-a">Semi-major Axis (a)</Label>
                      <Input
                        id="ellipse-a"
                        type="number"
                        value={ellipseA}
                        onChange={(e) => setEllipseA(e.target.value)}
                        placeholder="Enter semi-major axis"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="ellipse-b">Semi-minor Axis (b)</Label>
                      <Input
                        id="ellipse-b"
                        type="number"
                        value={ellipseB}
                        onChange={(e) => setEllipseB(e.target.value)}
                        placeholder="Enter semi-minor axis"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {calculations.area !== null && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Area</p>
                          <p className="text-2xl font-bold">
                            {calculations.area.toFixed(2)} {calculations.unit}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {calculations.formula} (π ≈ {Math.PI.toFixed(4)})
                          </p>
                        </div>
                        <Button
                          onClick={copyResult}
                          variant="outline"
                          size="sm"
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Regular Polygon */}
            <TabsContent value="polygon" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Regular Polygon Area Calculator</CardTitle>
                  <CardDescription>
                    Calculate the area of a regular polygon using number of
                    sides and side length
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="polygon-sides">Number of Sides</Label>
                      <Input
                        id="polygon-sides"
                        type="number"
                        min="3"
                        value={polygonSides}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (
                            val === "" ||
                            (parseFloat(val) >= 3 && parseFloat(val) <= 100)
                          ) {
                            setPolygonSides(val);
                          }
                        }}
                        placeholder="Enter number of sides (3-100)"
                        className="mt-1"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Minimum 3 sides (triangle)
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="polygon-side-length">Side Length</Label>
                      <Input
                        id="polygon-side-length"
                        type="number"
                        value={polygonSideLength}
                        onChange={(e) => setPolygonSideLength(e.target.value)}
                        placeholder="Enter side length"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {calculations.area !== null && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Area</p>
                          <p className="text-2xl font-bold">
                            {calculations.area.toFixed(2)} {calculations.unit}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {calculations.formula}
                          </p>
                        </div>
                        <Button
                          onClick={copyResult}
                          variant="outline"
                          size="sm"
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5" />
                About Area Calculations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Area</strong> is the measure of the space inside a
                two-dimensional shape. Different shapes require different
                formulas to calculate their area.
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>
                  <strong>Square:</strong> All sides are equal. Area = side ×
                  side
                </li>
                <li>
                  <strong>Rectangle:</strong> Opposite sides are equal. Area =
                  length × width
                </li>
                <li>
                  <strong>Circle:</strong> Area = π × radius² (π ≈ 3.14159)
                </li>
                <li>
                  <strong>Triangle:</strong> Area = (base × height) / 2
                </li>
                <li>
                  <strong>Trapezoid:</strong> Area = average of bases × height
                </li>
                <li>
                  <strong>Parallelogram:</strong> Area = base × height
                </li>
                <li>
                  <strong>Ellipse:</strong> Area = π × a × b (a and b are
                  semi-axes)
                </li>
                <li>
                  <strong>Regular Polygon:</strong> Area = (n × s²) / (4 ×
                  tan(π/n))
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end">
            <Button onClick={clearAll} variant="outline">
              Clear All
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
