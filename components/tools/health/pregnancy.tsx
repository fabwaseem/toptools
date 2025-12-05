"use client";

import { useState, useMemo } from "react";
import { Heart, Calendar, Baby, Info, TrendingUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface PregnancyMilestone {
  week: number;
  label: string;
  description: string;
}

const PREGNANCY_MILESTONES: PregnancyMilestone[] = [
  { week: 4, label: "Positive Test", description: "Pregnancy test can detect pregnancy" },
  { week: 8, label: "First Trimester", description: "Major organs begin forming" },
  { week: 12, label: "End of First Trimester", description: "Risk of miscarriage decreases" },
  { week: 16, label: "Gender Reveal", description: "Gender can often be determined" },
  { week: 20, label: "Halfway Point", description: "Mid-pregnancy ultrasound" },
  { week: 24, label: "Viability", description: "Baby can potentially survive outside womb" },
  { week: 28, label: "Third Trimester", description: "Final trimester begins" },
  { week: 32, label: "Rapid Growth", description: "Baby gains weight quickly" },
  { week: 36, label: "Full Term", description: "Baby is considered full-term" },
  { week: 40, label: "Due Date", description: "Expected delivery date" },
];

const TRIMESTERS = [
  { number: 1, start: 0, end: 12, label: "First Trimester", color: "text-pink-500", bgColor: "bg-pink-500" },
  { number: 2, start: 13, end: 27, label: "Second Trimester", color: "text-purple-500", bgColor: "bg-purple-500" },
  { number: 3, start: 28, end: 40, label: "Third Trimester", color: "text-rose-500", bgColor: "bg-rose-500" },
];

export function PregnancyCalculator() {
  const [lmpDate, setLmpDate] = useState("");
  const [conceptionDate, setConceptionDate] = useState("");

  const pregnancyData = useMemo(() => {
    let startDate: Date | null = null;

    if (lmpDate) {
      startDate = new Date(lmpDate);
    } else if (conceptionDate) {
      startDate = new Date(conceptionDate);
      // Conception is typically 2 weeks after LMP, so subtract 14 days
      startDate.setDate(startDate.getDate() - 14);
    }

    if (!startDate || isNaN(startDate.getTime())) {
      return null;
    }

    const today = new Date();
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + 280); // 40 weeks = 280 days

    const daysSinceStart = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const weeksPregnant = Math.floor(daysSinceStart / 7);
    const daysInCurrentWeek = daysSinceStart % 7;

    const currentTrimester = TRIMESTERS.find(
      (t) => weeksPregnant >= t.start && weeksPregnant <= t.end
    ) || TRIMESTERS[2];

    const progressPercentage = Math.min((weeksPregnant / 40) * 100, 100);

    // Calculate upcoming milestones
    const upcomingMilestones = PREGNANCY_MILESTONES.filter(
      (m) => m.week > weeksPregnant
    ).slice(0, 3);

    const passedMilestones = PREGNANCY_MILESTONES.filter(
      (m) => m.week <= weeksPregnant
    );

    return {
      startDate,
      dueDate,
      weeksPregnant: Math.max(0, weeksPregnant),
      daysInCurrentWeek,
      daysSinceStart: Math.max(0, daysSinceStart),
      currentTrimester,
      progressPercentage,
      upcomingMilestones,
      passedMilestones,
      isPastDue: today > dueDate,
      daysUntilDue: Math.floor((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
    };
  }, [lmpDate, conceptionDate]);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <Tabs defaultValue="lmp">
                <TabsList className="grid grid-cols-2 w-full mb-6">
                  <TabsTrigger value="lmp">Last Menstrual Period</TabsTrigger>
                  <TabsTrigger value="conception">Conception Date</TabsTrigger>
                </TabsList>

                <TabsContent value="lmp" className="space-y-4">
                  <div className="space-y-2">
                    <Label>Last Menstrual Period (LMP) Date</Label>
                    <Input
                      type="date"
                      value={lmpDate}
                      onChange={(e) => {
                        setLmpDate(e.target.value);
                        setConceptionDate("");
                      }}
                      max={new Date().toISOString().split("T")[0]}
                    />
                    <p className="text-sm text-muted-foreground">
                      Enter the first day of your last menstrual period
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="conception" className="space-y-4">
                  <div className="space-y-2">
                    <Label>Conception Date</Label>
                    <Input
                      type="date"
                      value={conceptionDate}
                      onChange={(e) => {
                        setConceptionDate(e.target.value);
                        setLmpDate("");
                      }}
                      max={new Date().toISOString().split("T")[0]}
                    />
                    <p className="text-sm text-muted-foreground">
                      Enter the estimated conception date
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Results */}
          {pregnancyData && (
            <>
              {/* Main Result Card */}
              <Card>
                <CardContent className="p-6">
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-pink-500/10 mb-4">
                      <Heart className="h-8 w-8 text-pink-500" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {pregnancyData.isPastDue ? "Past Due Date" : "Weeks Pregnant"}
                    </p>
                    <p
                      className={cn(
                        "text-6xl font-bold",
                        pregnancyData.currentTrimester.color
                      )}
                    >
                      {pregnancyData.weeksPregnant}
                    </p>
                    <p className="text-lg text-muted-foreground mt-1">
                      {pregnancyData.weeksPregnant} weeks, {pregnancyData.daysInCurrentWeek} days
                    </p>
                    <Badge
                      className={cn(
                        "mt-3",
                        pregnancyData.currentTrimester.bgColor,
                        "text-white"
                      )}
                    >
                      {pregnancyData.currentTrimester.label}
                    </Badge>
                  </div>

                  {/* Progress Bar */}
                  <div className="relative h-4 rounded-full overflow-hidden bg-gradient-to-r from-pink-500 via-purple-500 to-rose-500 mb-2">
                    <div
                      className="absolute top-0 h-full bg-white/30 transition-all duration-300"
                      style={{ width: `${pregnancyData.progressPercentage}%` }}
                    />
                    <div
                      className="absolute top-0 w-1 h-full bg-white shadow-lg"
                      style={{ left: `${pregnancyData.progressPercentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0 weeks</span>
                    <span>10</span>
                    <span>20</span>
                    <span>30</span>
                    <span>40 weeks</span>
                  </div>
                </CardContent>
              </Card>

              {/* Due Date Card */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Due Date Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-pink-500/10 border border-pink-500/20">
                    <p className="text-sm font-medium text-pink-600 dark:text-pink-400 mb-1">
                      Expected Due Date
                    </p>
                    <p className="text-2xl font-bold">
                      {formatDate(pregnancyData.dueDate)}
                    </p>
                  </div>

                  {pregnancyData.isPastDue ? (
                    <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                        Your due date has passed. Please consult with your healthcare provider.
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                        {pregnancyData.daysUntilDue} days until due date
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Trimester Information */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Pregnancy Trimesters</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {TRIMESTERS.map((trimester) => (
                      <div
                        key={trimester.number}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg",
                          pregnancyData.currentTrimester.number === trimester.number
                            ? `${trimester.bgColor}/20 border-2 ${trimester.bgColor}/40`
                            : "bg-muted/50 border border-transparent"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={cn("w-3 h-3 rounded-full", trimester.bgColor)}
                          />
                          <span className="font-medium">{trimester.label}</span>
                        </div>
                        <span className="text-muted-foreground">
                          Weeks {trimester.start}-{trimester.end}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Upcoming Milestones */}
              {pregnancyData.upcomingMilestones.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Upcoming Milestones
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {pregnancyData.upcomingMilestones.map((milestone) => {
                        const weeksUntil = milestone.week - pregnancyData.weeksPregnant;
                        return (
                          <div
                            key={milestone.week}
                            className="p-4 rounded-lg bg-muted/50 border border-primary/20"
                          >
                            <div className="flex items-start justify-between mb-1">
                              <div>
                                <p className="font-semibold">{milestone.label}</p>
                                <p className="text-sm text-muted-foreground">
                                  {milestone.description}
                                </p>
                              </div>
                              <Badge variant="outline">
                                Week {milestone.week}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              {weeksUntil === 1
                                ? "Next week"
                                : `In ${weeksUntil} weeks`}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* All Milestones Timeline */}
        <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Baby className="h-5 w-5" />
                    Pregnancy Timeline
                  </CardTitle>
          </CardHeader>
          <CardContent>
                  <div className="space-y-2">
                    {PREGNANCY_MILESTONES.map((milestone) => {
                      const isPassed = milestone.week <= pregnancyData.weeksPregnant;
                      const isCurrent =
                        milestone.week <= pregnancyData.weeksPregnant &&
                        milestone.week + 1 > pregnancyData.weeksPregnant;

                      return (
                        <div
                          key={milestone.week}
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-lg",
                            isCurrent
                              ? "bg-primary/20 border-2 border-primary/40"
                              : isPassed
                              ? "bg-muted/30"
                              : "bg-muted/50"
                          )}
                        >
                          <div
                            className={cn(
                              "w-3 h-3 rounded-full shrink-0",
                              isPassed
                                ? "bg-primary"
                                : isCurrent
                                ? "bg-primary animate-pulse"
                                : "bg-muted-foreground"
                            )}
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{milestone.label}</span>
                              <Badge variant="outline" className="text-xs">
                                Week {milestone.week}
                              </Badge>
                              {isCurrent && (
                                <Badge className="bg-primary text-xs">Current</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {milestone.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Disclaimer */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium mb-1">Important Information</p>
                  <p>
                    This calculator provides an estimate based on standard pregnancy
                    calculations (280 days from LMP). Actual due dates may vary. Only
                    about 5% of babies are born on their exact due date. Most babies
                    are born between 38-42 weeks. Always consult with your healthcare
                    provider for accurate pregnancy dating and care.
                  </p>
                </div>
              </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}
