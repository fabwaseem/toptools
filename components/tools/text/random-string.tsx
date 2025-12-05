"use client";

import { useState } from "react";
import { Shuffle, Copy, Check, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

const CHAR_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
  hex: "0123456789ABCDEF",
  alphanumeric:
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
};

export function RandomString() {
  const [length, setLength] = useState(32);
  const [count, setCount] = useState(5);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [customChars, setCustomChars] = useState("");
  const [strings, setStrings] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const generateStrings = () => {
    let charset = "";

    if (customChars) {
      charset = customChars;
    } else {
      if (includeUppercase) charset += CHAR_SETS.uppercase;
      if (includeLowercase) charset += CHAR_SETS.lowercase;
      if (includeNumbers) charset += CHAR_SETS.numbers;
      if (includeSymbols) charset += CHAR_SETS.symbols;
    }

    if (!charset) {
      toast.error("Please select at least one character set");
      return;
    }

    const generated: string[] = [];
    for (let i = 0; i < count; i++) {
      let str = "";
      for (let j = 0; j < length; j++) {
        str += charset.charAt(Math.floor(Math.random() * charset.length));
      }
      generated.push(str);
    }

    setStrings(generated);
    toast.success(`Generated ${count} strings`);
  };

  const copyString = async (index: number) => {
    await navigator.clipboard.writeText(strings[index]);
    setCopied(index);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = async () => {
    await navigator.clipboard.writeText(strings.join("\n"));
    toast.success("All strings copied");
  };

  const generatePreset = (
    preset: "password" | "token" | "hex" | "alphanumeric"
  ) => {
    switch (preset) {
      case "password":
        setIncludeUppercase(true);
        setIncludeLowercase(true);
        setIncludeNumbers(true);
        setIncludeSymbols(true);
        setLength(16);
        setCustomChars("");
        break;
      case "token":
        setIncludeUppercase(true);
        setIncludeLowercase(true);
        setIncludeNumbers(true);
        setIncludeSymbols(false);
        setLength(32);
        setCustomChars("");
        break;
      case "hex":
        setCustomChars(CHAR_SETS.hex);
        setLength(32);
        break;
      case "alphanumeric":
        setIncludeUppercase(true);
        setIncludeLowercase(true);
        setIncludeNumbers(true);
        setIncludeSymbols(false);
        setLength(24);
        setCustomChars("");
        break;
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-6 space-y-6">
              {/* Presets */}
              <div>
                <Label className="mb-2 block">Quick Presets</Label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => generatePreset("password")}
                  >
                    Password (16 chars)
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => generatePreset("token")}
                  >
                    API Token (32 chars)
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => generatePreset("hex")}
                  >
                    Hex String
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => generatePreset("alphanumeric")}
                  >
                    Alphanumeric
                  </Button>
                </div>
              </div>

              {/* Length and Count */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="length">Length</Label>
                  <Input
                    id="length"
                    type="number"
                    min={1}
                    max={256}
                    value={length}
                    onChange={(e) =>
                      setLength(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="count">Number of strings</Label>
                  <Input
                    id="count"
                    type="number"
                    min={1}
                    max={100}
                    value={count}
                    onChange={(e) =>
                      setCount(
                        Math.max(
                          1,
                          Math.min(100, parseInt(e.target.value) || 1)
                        )
                      )
                    }
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Character Sets */}
              <div>
                <Label className="mb-2 block">Character Sets</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="upper"
                      checked={includeUppercase}
                      onCheckedChange={setIncludeUppercase}
                      disabled={!!customChars}
                    />
                    <Label
                      htmlFor="upper"
                      className="font-normal cursor-pointer"
                    >
                      Uppercase (A-Z)
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="lower"
                      checked={includeLowercase}
                      onCheckedChange={setIncludeLowercase}
                      disabled={!!customChars}
                    />
                    <Label
                      htmlFor="lower"
                      className="font-normal cursor-pointer"
                    >
                      Lowercase (a-z)
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="numbers"
                      checked={includeNumbers}
                      onCheckedChange={setIncludeNumbers}
                      disabled={!!customChars}
                    />
                    <Label
                      htmlFor="numbers"
                      className="font-normal cursor-pointer"
                    >
                      Numbers (0-9)
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="symbols"
                      checked={includeSymbols}
                      onCheckedChange={setIncludeSymbols}
                      disabled={!!customChars}
                    />
                    <Label
                      htmlFor="symbols"
                      className="font-normal cursor-pointer"
                    >
                      Symbols (!@#$...)
                    </Label>
                  </div>
                </div>
              </div>

              {/* Custom Characters */}
              <div>
                <Label htmlFor="custom">
                  Custom Characters (overrides above)
                </Label>
                <Input
                  id="custom"
                  value={customChars}
                  onChange={(e) => setCustomChars(e.target.value)}
                  placeholder="Enter custom character set..."
                  className="mt-1 font-mono"
                />
              </div>

              <Button onClick={generateStrings} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate Strings
              </Button>
            </CardContent>
          </Card>

          {/* Generated Strings */}
          {strings.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label>Generated Strings</Label>
                  <Button variant="outline" size="sm" onClick={copyAll}>
                    <Copy className="h-4 w-4 mr-1" />
                    Copy All
                  </Button>
                </div>
                <div className="space-y-2">
                  {strings.map((str, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 p-3 bg-muted rounded-lg"
                    >
                      <code className="flex-1 text-sm font-mono break-all">
                        {str}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyString(index)}
                      >
                        {copied === index ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
