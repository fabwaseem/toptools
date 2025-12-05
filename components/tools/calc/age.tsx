"use client";

import { useState, useMemo } from "react";
import { Calendar, Cake } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalMonths: number;
  totalHours: number;
  totalMinutes: number;
  nextBirthday: number;
  zodiacSign: string;
  birthDay: string;
}

function getZodiacSign(month: number, day: number): string {
  const signs = [
    { name: "Capricorn", end: [1, 19] },
    { name: "Aquarius", end: [2, 18] },
    { name: "Pisces", end: [3, 20] },
    { name: "Aries", end: [4, 19] },
    { name: "Taurus", end: [5, 20] },
    { name: "Gemini", end: [6, 20] },
    { name: "Cancer", end: [7, 22] },
    { name: "Leo", end: [8, 22] },
    { name: "Virgo", end: [9, 22] },
    { name: "Libra", end: [10, 22] },
    { name: "Scorpio", end: [11, 21] },
    { name: "Sagittarius", end: [12, 21] },
    { name: "Capricorn", end: [12, 31] },
  ];

  for (const sign of signs) {
    if (month < sign.end[0] || (month === sign.end[0] && day <= sign.end[1])) {
      return sign.name;
    }
  }
  return "Capricorn";
}

function calculateAge(birthDate: Date, targetDate: Date): AgeResult {
  const birth = new Date(birthDate);
  const target = new Date(targetDate);

  // Calculate years, months, days
  let years = target.getFullYear() - birth.getFullYear();
  let months = target.getMonth() - birth.getMonth();
  let days = target.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  // Total calculations
  const diffTime = Math.abs(target.getTime() - birth.getTime());
  const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;
  const totalHours = Math.floor(diffTime / (1000 * 60 * 60));
  const totalMinutes = Math.floor(diffTime / (1000 * 60));

  // Next birthday
  const nextBirthday = new Date(
    target.getFullYear(),
    birth.getMonth(),
    birth.getDate()
  );
  if (nextBirthday <= target) {
    nextBirthday.setFullYear(target.getFullYear() + 1);
  }
  const daysUntilBirthday = Math.ceil(
    (nextBirthday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Zodiac sign
  const zodiacSign = getZodiacSign(birth.getMonth() + 1, birth.getDate());

  // Day of week born
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const birthDay = dayNames[birth.getDay()];

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    totalMonths,
    totalHours,
    totalMinutes,
    nextBirthday: daysUntilBirthday,
    zodiacSign,
    birthDay,
  };
}

export function AgeCalculator() {
  const [birthDate, setBirthDate] = useState("");
  const [targetDate, setTargetDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  const result = useMemo(() => {
    if (!birthDate) return null;

    const birth = new Date(birthDate);
    const target = new Date(targetDate);

    if (birth > target) {
      toast.error("Birth date cannot be in the future");
      return null;
    }

    return calculateAge(birth, target);
  }, [birthDate, targetDate]);

  const setToday = () => {
    setTargetDate(new Date().toISOString().split("T")[0]);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Label htmlFor="birthDate">Date of Birth</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    max={targetDate}
                    className="mt-1"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="targetDate">Calculate Age On</Label>
                    <Button variant="ghost" size="sm" onClick={setToday}>
                      Today
                    </Button>
                  </div>
                  <Input
                    id="targetDate"
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <>
              {/* Main Age Display */}
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
                <CardContent className="p-8 text-center">
                  <Cake className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <div className="text-5xl font-bold mb-2">
                    {result.years}{" "}
                    <span className="text-2xl font-normal text-muted-foreground">
                      years
                    </span>
                  </div>
                  <div className="text-2xl text-muted-foreground">
                    {result.months} months, {result.days} days
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Stats */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <StatCard
                  title="Total Days"
                  value={result.totalDays.toLocaleString()}
                />
                <StatCard
                  title="Total Weeks"
                  value={result.totalWeeks.toLocaleString()}
                />
                <StatCard
                  title="Total Months"
                  value={result.totalMonths.toLocaleString()}
                />
                <StatCard
                  title="Total Hours"
                  value={result.totalHours.toLocaleString()}
                />
                <StatCard
                  title="Total Minutes"
                  value={result.totalMinutes.toLocaleString()}
                />
                <StatCard
                  title="Days Until Birthday"
                  value={
                    result.nextBirthday === 0
                      ? "🎂 Today!"
                      : result.nextBirthday.toString()
                  }
                />
              </div>

              {/* Fun Facts */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Fun Facts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-muted-foreground">Zodiac Sign</span>
                      <span className="font-medium">{result.zodiacSign}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-muted-foreground">Born on</span>
                      <span className="font-medium">{result.birthDay}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {!birthDate && (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Enter your date of birth to calculate your age</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4 text-center">
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm text-muted-foreground">{title}</div>
      </CardContent>
    </Card>
  );
}
