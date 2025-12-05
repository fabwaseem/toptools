"use client";

import { useState, useMemo } from "react";
import { Percent, ArrowRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

const QUICK_DISCOUNTS = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75];

export function DiscountCalculator() {
  const [originalPrice, setOriginalPrice] = useState("100");
  const [discountPercent, setDiscountPercent] = useState(20);

  const calculations = useMemo(() => {
    const price = parseFloat(originalPrice) || 0;
    const discountAmount = price * (discountPercent / 100);
    const finalPrice = price - discountAmount;

    return {
      discountAmount: discountAmount.toFixed(2),
      finalPrice: finalPrice.toFixed(2),
      savings: discountAmount.toFixed(2),
    };
  }, [originalPrice, discountPercent]);

  // Reverse calculation: final price to original
  const [targetFinalPrice, setTargetFinalPrice] = useState("");
  const [targetDiscountPercent, setTargetDiscountPercent] = useState("20");

  const reverseCalculation = useMemo(() => {
    const final = parseFloat(targetFinalPrice) || 0;
    const discount = parseFloat(targetDiscountPercent) || 0;
    const original = final / (1 - discount / 100);
    return original.toFixed(2);
  }, [targetFinalPrice, targetDiscountPercent]);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Main Calculator */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Calculate Sale Price</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Original Price */}
              <div>
                <Label htmlFor="price">Original Price</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="pl-8 text-2xl h-14"
                  />
                </div>
              </div>

              {/* Discount Percentage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Discount</Label>
                  <span className="text-2xl font-bold text-primary">
                    {discountPercent}% OFF
                  </span>
                </div>
                <Slider
                  value={[discountPercent]}
                  onValueChange={(v) => setDiscountPercent(v[0])}
                  min={0}
                  max={99}
                  step={1}
                  className="mb-4"
                />
                <div className="flex flex-wrap gap-2">
                  {QUICK_DISCOUNTS.map((d) => (
                    <Button
                      key={d}
                      variant={discountPercent === d ? "default" : "outline"}
                      size="sm"
                      onClick={() => setDiscountPercent(d)}
                    >
                      {d}%
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardContent className="p-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 bg-background rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">
                    Original Price
                  </p>
                  <p className="text-2xl font-bold line-through text-muted-foreground">
                    ${parseFloat(originalPrice || "0").toFixed(2)}
                  </p>
                </div>

                <div className="text-center p-4 bg-background rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">You Save</p>
                  <p className="text-2xl font-bold text-green-600">
                    ${calculations.savings}
                  </p>
                </div>

                <div className="text-center p-4 bg-primary/20 rounded-lg border-2 border-primary">
                  <p className="text-sm text-muted-foreground mb-1">
                    Final Price
                  </p>
                  <p className="text-3xl font-bold text-primary">
                    ${calculations.finalPrice}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Visual Breakdown */}
          <Card>
            <CardContent className="p-6">
              <div className="h-8 rounded-full overflow-hidden flex bg-muted">
                <div
                  className="bg-primary transition-all flex items-center justify-center text-xs text-primary-foreground font-medium"
                  style={{ width: `${100 - discountPercent}%` }}
                >
                  {100 - discountPercent > 15 &&
                    `You Pay: ${100 - discountPercent}%`}
                </div>
                <div
                  className="bg-green-500 transition-all flex items-center justify-center text-xs text-white font-medium"
                  style={{ width: `${discountPercent}%` }}
                >
                  {discountPercent > 15 && `Save: ${discountPercent}%`}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reverse Calculator */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">
                Find Original Price from Sale Price
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-[1fr,auto,1fr,auto,1fr]">
                <div>
                  <Label>Final Price</Label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      $
                    </span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={targetFinalPrice}
                      onChange={(e) => setTargetFinalPrice(e.target.value)}
                      className="pl-8"
                      placeholder="80"
                    />
                  </div>
                </div>

                <div className="flex items-end justify-center pb-2">
                  <span className="text-muted-foreground">with</span>
                </div>

                <div>
                  <Label>Discount %</Label>
                  <div className="relative mt-1">
                    <Input
                      type="number"
                      min="0"
                      max="99"
                      value={targetDiscountPercent}
                      onChange={(e) => setTargetDiscountPercent(e.target.value)}
                      className="pr-8"
                      placeholder="20"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      %
                    </span>
                  </div>
                </div>

                <div className="flex items-end justify-center pb-2">
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>

                <div>
                  <Label>Original Price</Label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      $
                    </span>
                    <Input
                      type="text"
                      value={targetFinalPrice ? reverseCalculation : ""}
                      readOnly
                      className="pl-8 bg-muted/50"
                      placeholder="100"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Common Discounts Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Quick Reference</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Discount</th>
                      <th className="text-right py-2">You Pay</th>
                      <th className="text-right py-2">You Save</th>
                      <th className="text-right py-2">Final Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[10, 20, 25, 30, 40, 50, 60, 70, 75].map((d) => {
                      const price = parseFloat(originalPrice) || 100;
                      const savings = price * (d / 100);
                      const final = price - savings;
                      return (
                        <tr key={d} className="border-b last:border-0">
                          <td className="py-2 font-medium">{d}% OFF</td>
                          <td className="py-2 text-right">{100 - d}%</td>
                          <td className="py-2 text-right text-green-600">
                            ${savings.toFixed(2)}
                          </td>
                          <td className="py-2 text-right font-bold">
                            ${final.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
