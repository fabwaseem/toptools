"use client";

import { useState } from "react";
import {
  Shuffle,
  Plus,
  Trash2,
  Copy,
  Check,
  RefreshCw,
  Trophy,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function RandomPicker() {
  const [items, setItems] = useState<string[]>([
    "Option 1",
    "Option 2",
    "Option 3",
  ]);
  const [newItem, setNewItem] = useState("");
  const [pickedItems, setPickedItems] = useState<string[]>([]);
  const [pickCount, setPickCount] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [copied, setCopied] = useState(false);

  const addItem = () => {
    if (!newItem.trim()) return;
    if (items.includes(newItem.trim())) {
      toast.error("Item already exists");
      return;
    }
    setItems([...items, newItem.trim()]);
    setNewItem("");
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setItems([]);
    setPickedItems([]);
  };

  const pickRandom = () => {
    if (items.length === 0) {
      toast.error("Add some items first");
      return;
    }

    if (pickCount > items.length) {
      toast.error(`Can only pick ${items.length} items`);
      return;
    }

    setIsAnimating(true);

    // Animation effect
    let animationCount = 0;
    const interval = setInterval(() => {
      const randomItems: string[] = [];
      const available = [...items];
      for (let i = 0; i < pickCount; i++) {
        if (available.length === 0) break;
        const idx = Math.floor(Math.random() * available.length);
        randomItems.push(available[idx]);
        available.splice(idx, 1);
      }
      setPickedItems(randomItems);
      animationCount++;

      if (animationCount >= 15) {
        clearInterval(interval);
        // Final pick
        const finalPicked: string[] = [];
        const finalAvailable = [...items];
        for (let i = 0; i < pickCount; i++) {
          if (finalAvailable.length === 0) break;
          const idx = Math.floor(Math.random() * finalAvailable.length);
          finalPicked.push(finalAvailable[idx]);
          finalAvailable.splice(idx, 1);
        }
        setPickedItems(finalPicked);
        setIsAnimating(false);
      }
    }, 80);
  };

  const copyPicked = async () => {
    await navigator.clipboard.writeText(pickedItems.join("\n"));
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Result */}
          <Card className="border-primary/20">
            <CardContent className="p-8">
              <div className="text-center">
                {pickedItems.length > 0 ? (
                  <div
                    className={cn("space-y-4", isAnimating && "animate-pulse")}
                  >
                    <Trophy className="h-8 w-8 mx-auto text-amber-500" />
                    <div className="space-y-2">
                      {pickedItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent"
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                    {!isAnimating && (
                      <Button variant="ghost" size="sm" onClick={copyPicked}>
                        {copied ? (
                          <>
                            <Check className="h-4 w-4 mr-1" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-1" /> Copy
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-muted-foreground py-6">
                    <Shuffle className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>Add items and click pick to select randomly</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Pick Options */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="space-y-2 flex-1">
                  <Label>Number to Pick</Label>
                  <Input
                    type="number"
                    min={1}
                    max={items.length || 1}
                    value={pickCount}
                    onChange={(e) =>
                      setPickCount(Math.max(1, parseInt(e.target.value) || 1))
                    }
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={pickRandom}
                    disabled={items.length === 0 || isAnimating}
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    <RefreshCw
                      className={cn(
                        "mr-2 h-4 w-4",
                        isAnimating && "animate-spin"
                      )}
                    />
                    Pick Random
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Items List */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Items ({items.length})
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={clearAll}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add Item */}
              <div className="flex gap-2">
                <Input
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  placeholder="Enter an item..."
                  onKeyDown={(e) => e.key === "Enter" && addItem()}
                />
                <Button onClick={addItem}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Items */}
              {items.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {items.map((item, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="px-3 py-1.5 text-sm group cursor-default"
                    >
                      {item}
                      <button
                        onClick={() => removeItem(idx)}
                        className="ml-2 opacity-50 hover:opacity-100"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No items added yet
                </p>
              )}

              {/* Quick Add */}
              <div className="pt-4 border-t">
                <p className="text-xs text-muted-foreground mb-2">
                  Quick add examples:
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Pizza", "Burger", "Sushi", "Tacos", "Pasta"].map(
                    (item) => (
                      <Button
                        key={item}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (!items.includes(item)) {
                            setItems([...items, item]);
                          }
                        }}
                        disabled={items.includes(item)}
                      >
                        + {item}
                      </Button>
                    )
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
