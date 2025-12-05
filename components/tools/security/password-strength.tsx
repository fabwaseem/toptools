"use client";

import { useState, useMemo } from "react";
import {
  Shield,
  Eye,
  EyeOff,
  Info,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface StrengthCriteria {
  label: string;
  met: boolean;
  importance: "critical" | "important" | "optional";
}

export function PasswordStrength() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const analysis = useMemo(() => {
    const criteria: StrengthCriteria[] = [
      {
        label: "At least 8 characters",
        met: password.length >= 8,
        importance: "critical",
      },
      {
        label: "At least 12 characters",
        met: password.length >= 12,
        importance: "important",
      },
      {
        label: "At least 16 characters",
        met: password.length >= 16,
        importance: "optional",
      },
      {
        label: "Contains lowercase letters",
        met: /[a-z]/.test(password),
        importance: "critical",
      },
      {
        label: "Contains uppercase letters",
        met: /[A-Z]/.test(password),
        importance: "critical",
      },
      {
        label: "Contains numbers",
        met: /[0-9]/.test(password),
        importance: "important",
      },
      {
        label: "Contains special characters",
        met: /[^a-zA-Z0-9]/.test(password),
        importance: "important",
      },
      {
        label: "No common patterns (123, abc)",
        met:
          password.length > 0 &&
          !/123|abc|qwerty|password|111|aaa/i.test(password),
        importance: "important",
      },
      {
        label: "No repeated characters (aaa, 111)",
        met: password.length > 0 && !/(.)\1{2,}/.test(password),
        importance: "optional",
      },
    ];

    // Calculate score
    let score = 0;
    let maxScore = 0;

    criteria.forEach((c) => {
      const weight =
        c.importance === "critical"
          ? 20
          : c.importance === "important"
          ? 15
          : 10;
      maxScore += weight;
      if (c.met) score += weight;
    });

    // Bonus for length
    score += Math.min(password.length * 2, 30);
    maxScore += 30;

    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;

    let strength: "none" | "weak" | "fair" | "good" | "strong" | "excellent";
    let label: string;
    let color: string;

    if (!password) {
      strength = "none";
      label = "Enter a password";
      color = "bg-muted";
    } else if (percentage < 30) {
      strength = "weak";
      label = "Very Weak";
      color = "bg-red-500";
    } else if (percentage < 50) {
      strength = "fair";
      label = "Weak";
      color = "bg-orange-500";
    } else if (percentage < 70) {
      strength = "good";
      label = "Fair";
      color = "bg-yellow-500";
    } else if (percentage < 85) {
      strength = "strong";
      label = "Strong";
      color = "bg-lime-500";
    } else {
      strength = "excellent";
      label = "Very Strong";
      color = "bg-emerald-500";
    }

    // Calculate crack time estimate
    const charset =
      (/[a-z]/.test(password) ? 26 : 0) +
      (/[A-Z]/.test(password) ? 26 : 0) +
      (/[0-9]/.test(password) ? 10 : 0) +
      (/[^a-zA-Z0-9]/.test(password) ? 32 : 0);

    const combinations = Math.pow(charset || 1, password.length);
    const guessesPerSecond = 100000000000; // 100 billion
    const seconds = combinations / guessesPerSecond / 2;

    let crackTime: string;
    if (!password) {
      crackTime = "—";
    } else if (seconds < 1) {
      crackTime = "Instantly";
    } else if (seconds < 60) {
      crackTime = `${Math.round(seconds)} seconds`;
    } else if (seconds < 3600) {
      crackTime = `${Math.round(seconds / 60)} minutes`;
    } else if (seconds < 86400) {
      crackTime = `${Math.round(seconds / 3600)} hours`;
    } else if (seconds < 31536000) {
      crackTime = `${Math.round(seconds / 86400)} days`;
    } else if (seconds < 31536000 * 100) {
      crackTime = `${Math.round(seconds / 31536000)} years`;
    } else if (seconds < 31536000 * 1000000) {
      crackTime = `${Math.round(seconds / 31536000 / 1000)} thousand years`;
    } else {
      crackTime = "Millions of years";
    }

    return {
      criteria,
      score,
      maxScore,
      percentage,
      strength,
      label,
      color,
      crackTime,
    };
  }, [password]);

  const criticalMet = analysis.criteria
    .filter((c) => c.importance === "critical")
    .every((c) => c.met);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Password Input */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Enter Password to Check</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Type your password..."
                      className="pr-10 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Strength Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Strength</span>
                    <span className="font-medium">{analysis.label}</span>
                  </div>
                  <Progress
                    value={analysis.percentage}
                    className={cn("h-3", analysis.color)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          {password && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{password.length}</p>
                  <p className="text-sm text-muted-foreground">Characters</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">
                    {Math.round(analysis.percentage)}%
                  </p>
                  <p className="text-sm text-muted-foreground">Score</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xl font-bold">{analysis.crackTime}</p>
                  <p className="text-sm text-muted-foreground">
                    Est. Crack Time
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Criteria */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Password Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analysis.criteria.map((criterion, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded-lg transition-colors",
                      criterion.met ? "bg-emerald-500/10" : "bg-muted/50"
                    )}
                  >
                    {criterion.met ? (
                      <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <div
                        className={cn(
                          "h-4 w-4 rounded-full border-2 shrink-0",
                          criterion.importance === "critical"
                            ? "border-red-500"
                            : criterion.importance === "important"
                            ? "border-orange-500"
                            : "border-muted-foreground"
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "text-sm flex-1",
                        criterion.met
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      {criterion.label}
                    </span>
                    <span
                      className={cn(
                        "text-xs px-2 py-0.5 rounded",
                        criterion.importance === "critical"
                          ? "bg-red-500/10 text-red-500"
                          : criterion.importance === "important"
                          ? "bg-orange-500/10 text-orange-500"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {criterion.importance}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Warning */}
          {password && !criticalMet && (
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="p-4">
                <div className="flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
                  <div>
                    <p className="font-medium text-sm">
                      Critical requirements not met
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Your password doesn't meet the minimum security
                      requirements. Please ensure all critical criteria are
                      satisfied.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                <div className="space-y-2 text-sm">
                  <p className="font-medium">Security Tips</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>
                      • This check happens entirely in your browser - your
                      password is never sent anywhere
                    </li>
                    <li>• Use a unique password for each account</li>
                    <li>• Consider using a password manager</li>
                    <li>• Enable two-factor authentication when available</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
