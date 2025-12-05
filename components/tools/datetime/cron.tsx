"use client";

import { useState } from "react";
import { Timer, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CronExpressionParser() {
  const [cron, setCron] = useState("0 0 * * *");
  const [description, setDescription] = useState("");
  const [copied, setCopied] = useState(false);

  const parseCron = () => {
    const parts = cron.split(" ");
    if (parts.length !== 5) {
      setDescription("Invalid cron expression (need 5 parts)");
      return;
    }

    const [minute, hour, day, month, weekday] = parts;
    let desc = "";

    if (minute === "*") desc += "Every minute";
    else if (minute === "0") desc += "At minute 0";
    else desc += `At minute ${minute}`;

    if (hour === "*") desc += " of every hour";
    else if (hour !== "*") desc += ` of hour ${hour}`;

    if (day === "*") desc += ", every day";
    else desc += `, on day ${day}`;

    if (month !== "*") desc += ` of month ${month}`;

    if (weekday !== "*") desc += `, on ${weekday === "0" ? "Sunday" : weekday === "1" ? "Monday" : weekday === "2" ? "Tuesday" : weekday === "3" ? "Wednesday" : weekday === "4" ? "Thursday" : weekday === "5" ? "Friday" : "Saturday"}`;

    setDescription(desc || "Every minute");
  };

  const copyCron = async () => {
    try {
      await navigator.clipboard.writeText(cron);
      setCopied(true);
      toast.success("Copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Timer className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Cron Expression Parser</h1>
            </div>
            <p className="text-muted-foreground mt-2">Parse and generate cron expressions</p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Cron Expression</CardTitle>
                <Button variant="outline" size="sm" onClick={copyCron}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Expression (minute hour day month weekday)</Label>
                <Input
                  value={cron}
                  onChange={(e) => setCron(e.target.value)}
                  placeholder="0 0 * * *"
                  className="mt-1 font-mono"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Format: minute hour day month weekday (e.g., "0 0 * * *" = daily at midnight)
                </p>
              </div>
              <Button onClick={parseCron} className="w-full">
                Parse Expression
              </Button>
              {description && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="font-medium">{description}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
