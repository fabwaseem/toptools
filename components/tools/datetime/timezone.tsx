"use client";

import { useState, useEffect } from "react";
import { Globe } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const timezones = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Australia/Sydney",
  "UTC",
];

export function TimezoneConverter() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [fromTz, setFromTz] = useState("UTC");
  const [toTz, setToTz] = useState("America/New_York");
  const [converted, setConverted] = useState("");

  useEffect(() => {
    if (date) {
      try {
        const fromDate = new Date(date);
        const fromTime = fromDate.toLocaleString("en-US", { timeZone: fromTz });
        const toTime = fromDate.toLocaleString("en-US", { timeZone: toTz });
        setConverted(toTime);
      } catch (error) {
        setConverted("Invalid date");
      }
    }
  }, [date, fromTz, toTz]);

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Globe className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Timezone Converter</h1>
            </div>
            <p className="text-muted-foreground mt-2">Convert time between timezones</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Convert Time</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Date & Time</Label>
                <Input
                  type="datetime-local"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>From Timezone</Label>
                  <Select value={fromTz} onValueChange={setFromTz}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timezones.map((tz) => (
                        <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>To Timezone</Label>
                  <Select value={toTz} onValueChange={setToTz}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timezones.map((tz) => (
                        <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {converted && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Converted Time</p>
                  <p className="text-2xl font-bold">{converted}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
