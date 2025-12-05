"use client";

import { useState, useEffect } from "react";
import { Globe, Plus, Trash2, Clock } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TIMEZONES = [
  { value: "America/New_York", label: "New York", offset: "EST/EDT" },
  { value: "America/Los_Angeles", label: "Los Angeles", offset: "PST/PDT" },
  { value: "America/Chicago", label: "Chicago", offset: "CST/CDT" },
  { value: "America/Toronto", label: "Toronto", offset: "EST/EDT" },
  { value: "America/Sao_Paulo", label: "São Paulo", offset: "BRT" },
  { value: "Europe/London", label: "London", offset: "GMT/BST" },
  { value: "Europe/Paris", label: "Paris", offset: "CET/CEST" },
  { value: "Europe/Berlin", label: "Berlin", offset: "CET/CEST" },
  { value: "Europe/Moscow", label: "Moscow", offset: "MSK" },
  { value: "Asia/Dubai", label: "Dubai", offset: "GST" },
  { value: "Asia/Kolkata", label: "Mumbai", offset: "IST" },
  { value: "Asia/Singapore", label: "Singapore", offset: "SGT" },
  { value: "Asia/Shanghai", label: "Shanghai", offset: "CST" },
  { value: "Asia/Tokyo", label: "Tokyo", offset: "JST" },
  { value: "Asia/Seoul", label: "Seoul", offset: "KST" },
  { value: "Australia/Sydney", label: "Sydney", offset: "AEST/AEDT" },
  { value: "Pacific/Auckland", label: "Auckland", offset: "NZST/NZDT" },
  { value: "Pacific/Honolulu", label: "Honolulu", offset: "HST" },
  { value: "UTC", label: "UTC", offset: "UTC" },
];

interface ClockItem {
  id: string;
  timezone: string;
  label: string;
}

export function WorldClock() {
  const [clocks, setClocks] = useState<ClockItem[]>([
    { id: "1", timezone: "UTC", label: "UTC" },
    { id: "2", timezone: "America/New_York", label: "New York" },
    { id: "3", timezone: "Europe/London", label: "London" },
    { id: "4", timezone: "Asia/Tokyo", label: "Tokyo" },
  ]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedTimezone, setSelectedTimezone] = useState("Europe/Paris");

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (timezone: string): string => {
    return currentTime.toLocaleTimeString("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (timezone: string): string => {
    return currentTime.toLocaleDateString("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const getOffset = (timezone: string): string => {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        timeZoneName: "shortOffset",
      });
      const parts = formatter.formatToParts(currentTime);
      const offsetPart = parts.find((p) => p.type === "timeZoneName");
      return offsetPart?.value || "";
    } catch {
      return "";
    }
  };

  const addClock = () => {
    const tzInfo = TIMEZONES.find((tz) => tz.value === selectedTimezone);
    if (!tzInfo) return;

    if (clocks.some((c) => c.timezone === selectedTimezone)) {
      toast.error("Timezone already added");
      return;
    }

    setClocks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        timezone: selectedTimezone,
        label: tzInfo.label,
      },
    ]);
    toast.success(`Added ${tzInfo.label}`);
  };

  const removeClock = (id: string) => {
    setClocks((prev) => prev.filter((c) => c.id !== id));
  };

  const getLocalTime = (): string => {
    return currentTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const getLocalTimezone = (): string => {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Local Time */}
          <Card className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border-blue-500/20">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="h-5 w-5 text-blue-500" />
                <span className="text-sm text-muted-foreground">
                  Your Local Time
                </span>
              </div>
              <p className="text-4xl font-mono font-bold mb-1">
                {getLocalTime()}
              </p>
              <p className="text-sm text-muted-foreground">
                {getLocalTimezone()} • {formatDate(getLocalTimezone())}
              </p>
            </CardContent>
          </Card>

          {/* Add Clock */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-2">
                <Select
                  value={selectedTimezone}
                  onValueChange={setSelectedTimezone}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label} ({tz.offset})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={addClock}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Clock Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clocks.map((clock) => (
              <Card key={clock.id} className="relative group">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeClock(clock.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <CardContent className="p-6 text-center">
                  <h3 className="font-semibold mb-1">{clock.label}</h3>
                  <p className="text-3xl font-mono font-bold mb-2">
                    {formatTime(clock.timezone)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(clock.timezone)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {getOffset(clock.timezone)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {clocks.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No clocks added. Add a timezone above to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
