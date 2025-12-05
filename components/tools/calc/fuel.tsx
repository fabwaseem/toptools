"use client";

import { useState, useMemo } from "react";
import { Car, Fuel, DollarSign, MapPin, RotateCcw } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type UnitSystem = "imperial" | "metric";

export function FuelCostCalculator() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("imperial");
  const [distance, setDistance] = useState("");
  const [fuelEfficiency, setFuelEfficiency] = useState("");
  const [fuelPrice, setFuelPrice] = useState("");
  const [isRoundTrip, setIsRoundTrip] = useState(false);

  const calculations = useMemo(() => {
    const dist = parseFloat(distance) || 0;
    const efficiency = parseFloat(fuelEfficiency) || 0;
    const price = parseFloat(fuelPrice) || 0;

    if (dist <= 0 || efficiency <= 0 || price <= 0) {
      return null;
    }

    let totalDistance = dist;
    if (isRoundTrip) {
      totalDistance = dist * 2;
    }

    let fuelNeeded: number;
    let fuelUnit: string;
    let priceUnit: string;
    let totalCost: number;

    if (unitSystem === "imperial") {
      // MPG (miles per gallon)
      fuelNeeded = totalDistance / efficiency;
      fuelUnit = "gallons";
      priceUnit = "per gallon";
      totalCost = fuelNeeded * price;
    } else {
      // L/100km (liters per 100 kilometers)
      fuelNeeded = (totalDistance * efficiency) / 100;
      fuelUnit = "liters";
      priceUnit = "per liter";
      totalCost = fuelNeeded * price;
    }

    return {
      totalDistance,
      fuelNeeded: parseFloat(fuelNeeded.toFixed(2)),
      fuelUnit,
      priceUnit,
      totalCost: parseFloat(totalCost.toFixed(2)),
      costPerMile: unitSystem === "imperial"
        ? parseFloat((totalCost / totalDistance).toFixed(3))
        : null,
      costPerKm: unitSystem === "metric"
        ? parseFloat((totalCost / totalDistance).toFixed(3))
        : null,
    };
  }, [distance, fuelEfficiency, fuelPrice, unitSystem, isRoundTrip]);

  const reset = () => {
    setDistance("");
    setFuelEfficiency("");
    setFuelPrice("");
    setIsRoundTrip(false);
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!calculations) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Fuel Cost Calculation:
Distance: ${calculations.totalDistance} ${unitSystem === "imperial" ? "miles" : "km"}
Fuel Needed: ${calculations.fuelNeeded} ${calculations.fuelUnit}
Total Cost: $${calculations.totalCost.toFixed(2)}`;

    try {
      await navigator.clipboard.writeText(resultText);
      toast.success("Result copied to clipboard");
    } catch (error) {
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
              <Car className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Fuel Cost Calculator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Calculate fuel costs for your trips
            </p>
          </div>

          {/* Unit System Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Unit System</CardTitle>
              <CardDescription>
                Choose between Imperial (MPG) or Metric (L/100km)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs
                value={unitSystem}
                onValueChange={(v) => setUnitSystem(v as UnitSystem)}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="imperial">Imperial (MPG)</TabsTrigger>
                  <TabsTrigger value="metric">Metric (L/100km)</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Input Form */}
          <Card>
            <CardHeader>
              <CardTitle>Trip Details</CardTitle>
              <CardDescription>
                Enter your trip information to calculate fuel costs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Distance */}
              <div>
                <Label htmlFor="distance">
                  Distance ({unitSystem === "imperial" ? "Miles" : "Kilometers"})
                </Label>
                <Input
                  id="distance"
                  type="number"
                  min="0"
                  step="0.1"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  placeholder={
                    unitSystem === "imperial" ? "Enter miles" : "Enter kilometers"
                  }
                  className="mt-1"
                />
              </div>

              {/* Fuel Efficiency */}
              <div>
                <Label htmlFor="efficiency">
                  Fuel Efficiency (
                  {unitSystem === "imperial"
                    ? "MPG (Miles per Gallon)"
                    : "L/100km (Liters per 100 km)"}
                  )
                </Label>
                <Input
                  id="efficiency"
                  type="number"
                  min="0"
                  step="0.1"
                  value={fuelEfficiency}
                  onChange={(e) => setFuelEfficiency(e.target.value)}
                  placeholder={
                    unitSystem === "imperial"
                      ? "e.g., 25 MPG"
                      : "e.g., 8.5 L/100km"
                  }
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {unitSystem === "imperial"
                    ? "Average car: 20-30 MPG"
                    : "Average car: 7-10 L/100km"}
                </p>
              </div>

              {/* Fuel Price */}
              <div>
                <Label htmlFor="price">
                  Fuel Price ($
                  {unitSystem === "imperial" ? "per Gallon" : "per Liter"})
                </Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={fuelPrice}
                  onChange={(e) => setFuelPrice(e.target.value)}
                  placeholder={
                    unitSystem === "imperial"
                      ? "e.g., 3.50"
                      : "e.g., 1.20"
                  }
                  className="mt-1"
                />
              </div>

              {/* Round Trip */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-0.5">
                  <Label htmlFor="round-trip">Round Trip</Label>
                  <p className="text-sm text-muted-foreground">
                    Double the distance for return journey
                  </p>
                </div>
                <Switch
                  id="round-trip"
                  checked={isRoundTrip}
                  onCheckedChange={setIsRoundTrip}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button onClick={reset} variant="outline" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                {calculations && (
                  <Button onClick={copyResult} variant="outline" className="flex-1">
                    Copy Result
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {calculations && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Calculation Results</CardTitle>
                <CardDescription>Your fuel cost breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Total Distance */}
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <span className="text-muted-foreground">Total Distance</span>
                  </div>
                  <Badge variant="outline" className="text-lg">
                    {calculations.totalDistance}{" "}
                    {unitSystem === "imperial" ? "miles" : "km"}
                  </Badge>
                </div>

                {/* Fuel Needed */}
                <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <Fuel className="h-5 w-5 text-muted-foreground" />
                    <span className="text-muted-foreground">Fuel Needed</span>
                  </div>
                  <Badge variant="outline" className="text-lg">
                    {calculations.fuelNeeded} {calculations.fuelUnit}
                  </Badge>
                </div>

                {/* Total Cost */}
                <div className="flex items-center justify-between p-6 bg-primary/20 rounded-lg border-2 border-primary">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-6 w-6 text-primary" />
                    <span className="font-medium">Total Cost</span>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">
                      ${calculations.totalCost.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      @ ${fuelPrice} {calculations.priceUnit}
                    </p>
                  </div>
                </div>

                {/* Cost Per Unit Distance */}
                {(calculations.costPerMile || calculations.costPerKm) && (
                  <div className="flex items-center justify-between p-4 bg-background rounded-lg">
                    <span className="text-muted-foreground">Cost Per</span>
                    <Badge variant="outline" className="text-lg">
                      $
                      {unitSystem === "imperial"
                        ? calculations.costPerMile?.toFixed(3)
                        : calculations.costPerKm?.toFixed(3)}
                      /{unitSystem === "imperial" ? "mile" : "km"}
                    </Badge>
                  </div>
                )}

                {/* Round Trip Indicator */}
                {isRoundTrip && (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Calculation includes return journey (2x distance)
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}

          {/* Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5" />
                Tips & Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Fuel Efficiency:</strong> Check your vehicle's manual
                or use online resources to find your car's MPG or L/100km rating.
                Real-world efficiency may vary based on driving conditions.
              </p>
              <p>
                <strong>Fuel Prices:</strong> Prices vary by location and time.
                Check current prices at gas stations or use online fuel price
                trackers for accurate estimates.
              </p>
              <p>
                <strong>Factors Affecting Cost:</strong> Driving style, traffic
                conditions, vehicle load, and weather can all impact actual fuel
                consumption.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
