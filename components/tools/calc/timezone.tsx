"use client";

import { useState, useMemo, useEffect } from "react";
import { Globe, ArrowLeftRight, Copy, RotateCcw, Clock } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

interface Timezone {
  value: string;
  label: string;
  offset: string;
}

const TIMEZONES: Timezone[] = [
  { value: "UTC", label: "UTC (Coordinated Universal Time)", offset: "UTC+0" },
  { value: "America/New_York", label: "Eastern Time (ET)", offset: "UTC-5" },
  { value: "America/Chicago", label: "Central Time (CT)", offset: "UTC-6" },
  { value: "America/Denver", label: "Mountain Time (MT)", offset: "UTC-7" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)", offset: "UTC-8" },
  { value: "America/Phoenix", label: "Arizona Time (MST)", offset: "UTC-7" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)", offset: "UTC-9" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HST)", offset: "UTC-10" },
  { value: "Europe/London", label: "London (GMT/BST)", offset: "UTC+0" },
  { value: "Europe/Paris", label: "Paris (CET/CEST)", offset: "UTC+1" },
  { value: "Europe/Berlin", label: "Berlin (CET/CEST)", offset: "UTC+1" },
  { value: "Europe/Rome", label: "Rome (CET/CEST)", offset: "UTC+1" },
  { value: "Europe/Madrid", label: "Madrid (CET/CEST)", offset: "UTC+1" },
  { value: "Europe/Amsterdam", label: "Amsterdam (CET/CEST)", offset: "UTC+1" },
  { value: "Europe/Stockholm", label: "Stockholm (CET/CEST)", offset: "UTC+1" },
  { value: "Europe/Zurich", label: "Zurich (CET/CEST)", offset: "UTC+1" },
  { value: "Europe/Vienna", label: "Vienna (CET/CEST)", offset: "UTC+1" },
  { value: "Europe/Athens", label: "Athens (EET/EEST)", offset: "UTC+2" },
  { value: "Europe/Moscow", label: "Moscow (MSK)", offset: "UTC+3" },
  { value: "Asia/Dubai", label: "Dubai (GST)", offset: "UTC+4" },
  { value: "Asia/Karachi", label: "Karachi (PKT)", offset: "UTC+5" },
  { value: "Asia/Kolkata", label: "Mumbai/Delhi (IST)", offset: "UTC+5:30" },
  { value: "Asia/Dhaka", label: "Dhaka (BST)", offset: "UTC+6" },
  { value: "Asia/Bangkok", label: "Bangkok (ICT)", offset: "UTC+7" },
  { value: "Asia/Singapore", label: "Singapore (SGT)", offset: "UTC+8" },
  { value: "Asia/Hong_Kong", label: "Hong Kong (HKT)", offset: "UTC+8" },
  { value: "Asia/Shanghai", label: "Shanghai (CST)", offset: "UTC+8" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)", offset: "UTC+9" },
  { value: "Asia/Seoul", label: "Seoul (KST)", offset: "UTC+9" },
  { value: "Australia/Sydney", label: "Sydney (AEDT/AEST)", offset: "UTC+10" },
  { value: "Australia/Melbourne", label: "Melbourne (AEDT/AEST)", offset: "UTC+10" },
  { value: "Australia/Brisbane", label: "Brisbane (AEST)", offset: "UTC+10" },
  { value: "Australia/Perth", label: "Perth (AWST)", offset: "UTC+8" },
  { value: "Pacific/Auckland", label: "Auckland (NZDT/NZST)", offset: "UTC+12" },
  { value: "America/Toronto", label: "Toronto (EST/EDT)", offset: "UTC-5" },
  { value: "America/Vancouver", label: "Vancouver (PST/PDT)", offset: "UTC-8" },
  { value: "America/Mexico_City", label: "Mexico City (CST/CDT)", offset: "UTC-6" },
  { value: "America/Sao_Paulo", label: "São Paulo (BRT)", offset: "UTC-3" },
  { value: "America/Buenos_Aires", label: "Buenos Aires (ART)", offset: "UTC-3" },
  { value: "Africa/Cairo", label: "Cairo (EET)", offset: "UTC+2" },
  { value: "Africa/Johannesburg", label: "Johannesburg (SAST)", offset: "UTC+2" },
  { value: "Africa/Lagos", label: "Lagos (WAT)", offset: "UTC+1" },
];

export function TimezoneConverter() {
  const [fromTimezone, setFromTimezone] = useState("UTC");
  const [toTimezone, setToTimezone] = useState("America/New_York");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("12:00:00");
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const getTimezoneOffset = (timezone: string): number => {
    try {
      const now = new Date();
      const utcDate = new Date(now.toLocaleString("en-US", { timeZone: "UTC" }));
      const tzDate = new Date(now.toLocaleString("en-US", { timeZone: timezone }));
      return (tzDate.getTime() - utcDate.getTime()) / (1000 * 60);
    } catch {
      return 0;
    }
  };

  const formatTimezoneOffset = (timezone: string): string => {
    const offsetMinutes = getTimezoneOffset(timezone);
    const hours = Math.floor(Math.abs(offsetMinutes) / 60);
    const minutes = Math.abs(offsetMinutes) % 60;
    const sign = offsetMinutes >= 0 ? "+" : "-";
    return `UTC${sign}${hours}${minutes > 0 ? `:${minutes.toString().padStart(2, "0")}` : ""}`;
  };

  const convertTime = useMemo(() => {
    if (!date || !time) {
      return null;
    }

    try {
      // Parse input
      const [year, month, day] = date.split("-").map(Number);
      const [hours, minutes, seconds] = time.split(":").map(Number);

      // Create a date string in ISO format
      const dateTimeStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

      // The challenge: JavaScript Date assumes local timezone
      // We need to interpret the input as being in the source timezone
      // Then convert to target timezone

      // Method: Create date assuming it's UTC, then adjust based on timezone offsets
      const utcDate = new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds));

      // Get timezone offsets
      const fromOffset = getTimezoneOffset(fromTimezone);
      const toOffset = getTimezoneOffset(toTimezone);

      // Adjust: if source timezone is UTC-5, and we created a UTC date,
      // we need to subtract 5 hours to get the actual UTC time
      const actualUtc = new Date(utcDate.getTime() - fromOffset * 60 * 1000);

      // Now convert to target timezone by adding its offset
      const targetUtc = new Date(actualUtc.getTime() + toOffset * 60 * 1000);

      // Format results
      const fromFormatted = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")} ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

      const toFormatted = targetUtc.toLocaleString("en-US", {
        timeZone: "UTC",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).replace(/,/g, "").replace(/\//g, "-");

      return {
        from: fromFormatted,
        to: toFormatted,
        fromOffset: formatTimezoneOffset(fromTimezone),
        toOffset: formatTimezoneOffset(toTimezone),
        fromDate: utcDate,
        toDate: targetUtc,
      };
    } catch (error) {
      console.error("Conversion error:", error);
      return null;
    }
  }, [date, time, fromTimezone, toTimezone]);

  const setCurrentDateTime = () => {
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0];
    const timeStr = now.toTimeString().split(" ")[0];
    setDate(dateStr);
    setTime(timeStr);
    toast.success("Set to current date and time");
  };

  const swapTimezones = () => {
    const temp = fromTimezone;
    setFromTimezone(toTimezone);
    setToTimezone(temp);
    toast.success("Timezones swapped");
  };

  const reset = () => {
    setDate("");
    setTime("12:00:00");
    setFromTimezone("UTC");
    setToTimezone("America/New_York");
    toast.success("Reset");
  };

  const copyResult = async () => {
    if (!convertTime) {
      toast.error("No result to copy");
      return;
    }

    const resultText = `Timezone Conversion:
From: ${convertTime.from} (${fromTimezone})
To: ${convertTime.to} (${toTimezone})`;
    try {
      await navigator.clipboard.writeText(resultText);
      toast.success("Result copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  const getCurrentTimeInTimezone = (timezone: string): string => {
    return currentTime.toLocaleString("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Globe className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Timezone Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert time between different timezones
            </p>
          </div>

          {/* Current Time Display */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Current Time
              </CardTitle>
              <CardDescription>
                Live time in selected timezones
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">
                    {TIMEZONES.find((tz) => tz.value === fromTimezone)?.label}
                  </p>
                  <p className="text-2xl font-mono font-bold">
                    {getCurrentTimeInTimezone(fromTimezone)}
                  </p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">
                    {TIMEZONES.find((tz) => tz.value === toTimezone)?.label}
                  </p>
                  <p className="text-2xl font-mono font-bold">
                    {getCurrentTimeInTimezone(toTimezone)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Converter */}
          <Card>
            <CardHeader>
              <CardTitle>Convert Time</CardTitle>
              <CardDescription>
                Enter a date and time to convert between timezones
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Date and Time Input */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    step="1"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              {/* From Timezone */}
              <div>
                <Label htmlFor="from-timezone">From Timezone</Label>
                <Select
                  value={fromTimezone}
                  onValueChange={setFromTimezone}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label} ({formatTimezoneOffset(tz.value)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center">
                <Button
                  onClick={swapTimezones}
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </Button>
              </div>

              {/* To Timezone */}
              <div>
                <Label htmlFor="to-timezone">To Timezone</Label>
                <Select
                  value={toTimezone}
                  onValueChange={setToTimezone}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label} ({formatTimezoneOffset(tz.value)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  onClick={setCurrentDateTime}
                  variant="outline"
                  className="flex-1"
                >
                  Use Current Time
                </Button>
                <Button onClick={reset} variant="outline" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                {convertTime && (
                  <Button onClick={copyResult} variant="outline" className="flex-1">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {convertTime && date && time && (
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle>Conversion Result</CardTitle>
                <CardDescription>Your timezone conversion</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  {/* From */}
                  <div className="p-4 bg-background rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">From</p>
                        <p className="text-lg font-medium">
                          {TIMEZONES.find((tz) => tz.value === fromTimezone)?.label}
                        </p>
                        <Badge variant="outline" className="mt-1">
                          {convertTime.fromOffset}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-mono font-bold">
                          {convertTime.from}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex justify-center">
                    <ArrowLeftRight className="h-6 w-6 text-muted-foreground" />
                  </div>

                  {/* To */}
                  <div className="p-4 bg-primary/20 rounded-lg border-2 border-primary">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">To</p>
                        <p className="text-lg font-medium">
                          {TIMEZONES.find((tz) => tz.value === toTimezone)?.label}
                        </p>
                        <Badge variant="outline" className="mt-1">
                          {convertTime.toOffset}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-mono font-bold text-primary">
                          {convertTime.to}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Popular Timezones */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Popular Timezones</CardTitle>
              <CardDescription>
                Quick reference for common timezones
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  "UTC",
                  "America/New_York",
                  "America/Los_Angeles",
                  "Europe/London",
                  "Asia/Tokyo",
                  "Asia/Shanghai",
                  "Australia/Sydney",
                ].map((tz) => {
                  const tzInfo = TIMEZONES.find((t) => t.value === tz);
                  if (!tzInfo) return null;
                  return (
                    <div
                      key={tz}
                      className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => {
                        if (fromTimezone === tz) {
                          setToTimezone(tz);
                        } else {
                          setFromTimezone(tz);
                        }
                      }}
                    >
                      <p className="font-medium text-sm">{tzInfo.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatTimezoneOffset(tz)}
                      </p>
                      <p className="text-xs font-mono mt-1">
                        {getCurrentTimeInTimezone(tz)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Timezone Conversion</AlertTitle>
            <AlertDescription>
              This converter accounts for daylight saving time (DST) automatically.
              Timezone offsets are calculated based on the current date and may vary
              throughout the year. The "Current Time" display updates every second
              to show live time in both selected timezones.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
