"use client";

import { useState, useMemo } from "react";
import { CalendarRange, ArrowLeftRight } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DateDiff() {
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const future = new Date();
    future.setMonth(future.getMonth() + 1);
    return future.toISOString().split("T")[0];
  });

  const diff = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Swap if end is before start
    const [earlier, later] = start <= end ? [start, end] : [end, start];

    const diffTime = Math.abs(later.getTime() - earlier.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30.44);
    const diffYears = Math.floor(diffDays / 365.25);
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffSeconds = Math.floor(diffTime / 1000);

    // Calculate exact years, months, days
    let years = later.getFullYear() - earlier.getFullYear();
    let months = later.getMonth() - earlier.getMonth();
    let days = later.getDate() - earlier.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(later.getFullYear(), later.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    // Calculate weekdays (excluding weekends)
    let weekdays = 0;
    let weekends = 0;
    const current = new Date(earlier);
    while (current < later) {
      const day = current.getDay();
      if (day === 0 || day === 6) {
        weekends++;
      } else {
        weekdays++;
      }
      current.setDate(current.getDate() + 1);
    }

    return {
      isReversed: start > end,
      exact: { years, months, days },
      totalDays: diffDays,
      totalWeeks: diffWeeks,
      totalMonths: diffMonths,
      totalYears: diffYears,
      totalHours: diffHours,
      totalMinutes: diffMinutes,
      totalSeconds: diffSeconds,
      weekdays,
      weekends,
    };
  }, [startDate, endDate]);

  const swapDates = () => {
    const temp = startDate;
    setStartDate(endDate);
    setEndDate(temp);
    toast.success("Dates swapped");
  };

  const setToday = (which: "start" | "end") => {
    const today = new Date().toISOString().split("T")[0];
    if (which === "start") {
      setStartDate(today);
    } else {
      setEndDate(today);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Date Inputs */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-6 md:grid-cols-[1fr,auto,1fr]">
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="startDate">Start Date</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setToday("start")}
                    >
                      Today
                    </Button>
                  </div>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div className="flex items-end justify-center pb-1">
                  <Button variant="ghost" size="icon" onClick={swapDates}>
                    <ArrowLeftRight className="h-4 w-4" />
                  </Button>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="endDate">End Date</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setToday("end")}
                    >
                      Today
                    </Button>
                  </div>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exact Difference */}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardContent className="p-6 text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Exact Difference
              </p>
              <div className="flex items-center justify-center gap-4 text-4xl font-bold">
                {diff.exact.years > 0 && (
                  <div>
                    <span className="text-primary">{diff.exact.years}</span>
                    <span className="text-lg font-normal text-muted-foreground ml-1">
                      {diff.exact.years === 1 ? "year" : "years"}
                    </span>
                  </div>
                )}
                {diff.exact.months > 0 && (
                  <div>
                    <span className="text-primary">{diff.exact.months}</span>
                    <span className="text-lg font-normal text-muted-foreground ml-1">
                      {diff.exact.months === 1 ? "month" : "months"}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-primary">{diff.exact.days}</span>
                  <span className="text-lg font-normal text-muted-foreground ml-1">
                    {diff.exact.days === 1 ? "day" : "days"}
                  </span>
                </div>
              </div>
              {diff.isReversed && (
                <p className="text-sm text-orange-500 mt-2">
                  (End date is before start date)
                </p>
              )}
            </CardContent>
          </Card>

          {/* Detailed Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Total Days"
              value={diff.totalDays.toLocaleString()}
            />
            <StatCard
              label="Total Weeks"
              value={diff.totalWeeks.toLocaleString()}
              subvalue={`${diff.totalDays % 7} extra days`}
            />
            <StatCard
              label="Total Months"
              value={diff.totalMonths.toLocaleString()}
              subvalue="~30.44 days each"
            />
            <StatCard
              label="Total Hours"
              value={diff.totalHours.toLocaleString()}
            />
            <StatCard
              label="Total Minutes"
              value={diff.totalMinutes.toLocaleString()}
            />
            <StatCard
              label="Total Seconds"
              value={diff.totalSeconds.toLocaleString()}
            />
          </div>

          {/* Weekday Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Business Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-3xl font-bold text-primary">
                    {diff.weekdays.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">Weekdays</p>
                </div>
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-3xl font-bold">
                    {diff.weekends.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">Weekend Days</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  subvalue,
}: {
  label: string;
  value: string;
  subvalue?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4 text-center">
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm text-muted-foreground">{label}</div>
        {subvalue && (
          <div className="text-xs text-muted-foreground mt-1">{subvalue}</div>
        )}
      </CardContent>
    </Card>
  );
}
