"use client";

import { useState } from "react";
import { GraduationCap, Plus, Trash2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Course {
  id: string;
  name: string;
  credits: number;
  grade: string;
}

const GRADE_POINTS: Record<string, number> = {
  "A+": 4.0,
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  "C-": 1.7,
  "D+": 1.3,
  D: 1.0,
  "D-": 0.7,
  F: 0.0,
};

const GRADES = Object.keys(GRADE_POINTS);

export function GpaCalculator() {
  const [courses, setCourses] = useState<Course[]>([
    { id: "1", name: "Math", credits: 3, grade: "A" },
    { id: "2", name: "English", credits: 3, grade: "B+" },
    { id: "3", name: "Science", credits: 4, grade: "A-" },
  ]);

  const addCourse = () => {
    setCourses((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name: "",
        credits: 3,
        grade: "A",
      },
    ]);
  };

  const removeCourse = (id: string) => {
    if (courses.length <= 1) {
      toast.error("Keep at least one course");
      return;
    }
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCourse = (
    id: string,
    field: keyof Course,
    value: string | number
  ) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const calculateGPA = (): number => {
    let totalPoints = 0;
    let totalCredits = 0;

    for (const course of courses) {
      const gradePoints = GRADE_POINTS[course.grade] || 0;
      totalPoints += gradePoints * course.credits;
      totalCredits += course.credits;
    }

    return totalCredits > 0 ? totalPoints / totalCredits : 0;
  };

  const getTotalCredits = (): number => {
    return courses.reduce((sum, c) => sum + c.credits, 0);
  };

  const getLetterGrade = (gpa: number): string => {
    if (gpa >= 3.7) return "A";
    if (gpa >= 3.3) return "A-/B+";
    if (gpa >= 3.0) return "B";
    if (gpa >= 2.7) return "B-/C+";
    if (gpa >= 2.0) return "C";
    if (gpa >= 1.0) return "D";
    return "F";
  };

  const gpa = calculateGPA();

  const reset = () => {
    setCourses([{ id: "1", name: "", credits: 3, grade: "A" }]);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* GPA Display */}
          <Card className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500/20">
            <CardContent className="p-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">Your GPA</p>
              <p className="text-5xl font-bold mb-2">{gpa.toFixed(2)}</p>
              <p className="text-lg text-muted-foreground">
                {getLetterGrade(gpa)} • {getTotalCredits()} Credit Hours
              </p>
            </CardContent>
          </Card>

          {/* Courses */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Courses</CardTitle>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={reset}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="flex items-center gap-2 p-3 bg-muted rounded-lg"
                >
                  <Input
                    value={course.name}
                    onChange={(e) =>
                      updateCourse(course.id, "name", e.target.value)
                    }
                    placeholder="Course name"
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={course.credits}
                    onChange={(e) =>
                      updateCourse(
                        course.id,
                        "credits",
                        parseInt(e.target.value) || 0
                      )
                    }
                    min={1}
                    max={10}
                    className="w-20"
                  />
                  <Select
                    value={course.grade}
                    onValueChange={(v) => updateCourse(course.id, "grade", v)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {GRADES.map((grade) => (
                        <SelectItem key={grade} value={grade}>
                          {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCourse(course.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <Button onClick={addCourse} variant="outline" className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Course
              </Button>
            </CardContent>
          </Card>

          {/* Grade Scale */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Grade Scale</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 text-sm">
                {GRADES.map((grade) => (
                  <div key={grade} className="text-center p-2 bg-muted rounded">
                    <p className="font-medium">{grade}</p>
                    <p className="text-muted-foreground">
                      {GRADE_POINTS[grade].toFixed(1)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* GPA Scale Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">GPA Scale</p>
              <div className="grid gap-1 sm:grid-cols-2">
                <span>3.7 - 4.0: Dean&apos;s List / Honors</span>
                <span>3.0 - 3.69: Good Standing</span>
                <span>2.0 - 2.99: Satisfactory</span>
                <span>Below 2.0: Academic Probation</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
