"use client";

import { useState, useCallback } from "react";
import {
  Key,
  Copy,
  RefreshCw,
  Check,
  Eye,
  EyeOff,
  Shield,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function PasswordGenerator() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPassword, setShowPassword] = useState(true);

  const generatePassword = useCallback(() => {
    let charset = "";
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";
    const ambiguous = "0O1lI";

    if (includeUppercase) charset += uppercase;
    if (includeLowercase) charset += lowercase;
    if (includeNumbers) charset += numbers;
    if (includeSymbols) charset += symbols;

    if (excludeAmbiguous) {
      charset = charset
        .split("")
        .filter((c) => !ambiguous.includes(c))
        .join("");
    }

    if (charset.length === 0) {
      toast.error("Please select at least one character type");
      return;
    }

    let newPassword = "";
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);

    for (let i = 0; i < length; i++) {
      newPassword += charset[array[i] % charset.length];
    }

    setPassword(newPassword);
    setCopied(false);
  }, [
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSymbols,
    excludeAmbiguous,
  ]);

  const copyToClipboard = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    toast.success("Password copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const getPasswordStrength = () => {
    if (!password) return { label: "None", score: 0, color: "bg-muted" };

    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;

    if (score <= 2) return { label: "Weak", score: 1, color: "bg-red-500" };
    if (score <= 4) return { label: "Fair", score: 2, color: "bg-orange-500" };
    if (score <= 5) return { label: "Good", score: 3, color: "bg-yellow-500" };
    if (score <= 6) return { label: "Strong", score: 4, color: "bg-lime-500" };
    return { label: "Very Strong", score: 5, color: "bg-emerald-500" };
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Password Display */}
          <Card>
            <CardContent className="p-6">
              <div className="relative">
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-lg border-2 bg-muted/50 p-4 font-mono text-lg transition-colors",
                    password ? "border-primary/20" : "border-transparent"
                  )}
                >
                  <div className="flex-1 break-all">
                    {password ? (
                      showPassword ? (
                        password
                      ) : (
                        "•".repeat(password.length)
                      )
                    ) : (
                      <span className="text-muted-foreground">
                        Click generate to create a password
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={!password}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={copyToClipboard}
                      disabled={!password}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Strength Indicator */}
                {password && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-muted-foreground">
                        Password Strength
                      </span>
                      <span className="font-medium">{strength.label}</span>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className={cn(
                            "h-2 flex-1 rounded-full transition-colors",
                            i <= strength.score ? strength.color : "bg-muted"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Generate Button */}
          <Button onClick={generatePassword} size="lg" className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            Generate Password
          </Button>

          {/* Options */}
          <Card>
            <CardContent className="p-6 space-y-6">
              {/* Length */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Password Length</Label>
                  <span className="text-sm font-mono font-medium bg-primary/10 px-2 py-0.5 rounded">
                    {length}
                  </span>
                </div>
                <Slider
                  value={[length]}
                  onValueChange={(v) => setLength(v[0])}
                  min={4}
                  max={64}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>4</span>
                  <span>64</span>
                </div>
              </div>

              {/* Character Types */}
              <div className="space-y-4">
                <Label>Character Types</Label>

                <div className="grid gap-3">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="uppercase"
                      className="font-normal cursor-pointer"
                    >
                      Uppercase Letters (A-Z)
                    </Label>
                    <Switch
                      id="uppercase"
                      checked={includeUppercase}
                      onCheckedChange={setIncludeUppercase}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="lowercase"
                      className="font-normal cursor-pointer"
                    >
                      Lowercase Letters (a-z)
                    </Label>
                    <Switch
                      id="lowercase"
                      checked={includeLowercase}
                      onCheckedChange={setIncludeLowercase}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="numbers"
                      className="font-normal cursor-pointer"
                    >
                      Numbers (0-9)
                    </Label>
                    <Switch
                      id="numbers"
                      checked={includeNumbers}
                      onCheckedChange={setIncludeNumbers}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="symbols"
                      className="font-normal cursor-pointer"
                    >
                      Symbols (!@#$%^&*)
                    </Label>
                    <Switch
                      id="symbols"
                      checked={includeSymbols}
                      onCheckedChange={setIncludeSymbols}
                    />
                  </div>
                </div>
              </div>

              {/* Advanced Options */}
              <div className="space-y-4 pt-4 border-t">
                <Label>Advanced Options</Label>

                <div className="flex items-center justify-between">
                  <div>
                    <Label
                      htmlFor="ambiguous"
                      className="font-normal cursor-pointer"
                    >
                      Exclude Ambiguous Characters
                    </Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Removes 0, O, 1, l, I to avoid confusion
                    </p>
                  </div>
                  <Switch
                    id="ambiguous"
                    checked={excludeAmbiguous}
                    onCheckedChange={setExcludeAmbiguous}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="p-4">
              <div className="flex gap-3">
                <Shield className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-sm">Password Security Tips</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Use at least 12 characters for important accounts</li>
                    <li>• Include a mix of all character types</li>
                    <li>• Never reuse passwords across different sites</li>
                    <li>• Consider using a password manager</li>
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
