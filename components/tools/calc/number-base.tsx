"use client";

import { useState, useMemo } from "react";
import { Binary, Copy, Check, Trash2 } from "lucide-react";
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

type Base = "2" | "8" | "10" | "16";

const BASES: { value: Base; label: string; prefix: string }[] = [
  { value: "2", label: "Binary", prefix: "0b" },
  { value: "8", label: "Octal", prefix: "0o" },
  { value: "10", label: "Decimal", prefix: "" },
  { value: "16", label: "Hexadecimal", prefix: "0x" },
];

export function NumberBaseConverter() {
  const [inputValue, setInputValue] = useState("255");
  const [inputBase, setInputBase] = useState<Base>("10");
  const [copied, setCopied] = useState<string | null>(null);

  const conversions = useMemo(() => {
    try {
      // Parse the input value based on the selected base
      const decimal = parseInt(inputValue, parseInt(inputBase));

      if (isNaN(decimal) || decimal < 0) {
        return null;
      }

      return {
        binary: decimal.toString(2),
        octal: decimal.toString(8),
        decimal: decimal.toString(10),
        hex: decimal.toString(16).toUpperCase(),
      };
    } catch {
      return null;
    }
  }, [inputValue, inputBase]);

  const copyValue = async (value: string, type: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(type);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const clear = () => {
    setInputValue("");
  };

  const loadSample = (value: string, base: Base) => {
    setInputValue(value);
    setInputBase(base);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-[1fr,150px]">
                  <div>
                    <Label htmlFor="input">Input Value</Label>
                    <Input
                      id="input"
                      value={inputValue}
                      onChange={(e) =>
                        setInputValue(e.target.value.toUpperCase())
                      }
                      placeholder="Enter a number..."
                      className="mt-1 font-mono text-lg"
                    />
                  </div>
                  <div>
                    <Label>Input Base</Label>
                    <Select
                      value={inputBase}
                      onValueChange={(v) => setInputBase(v as Base)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {BASES.map((base) => (
                          <SelectItem key={base.value} value={base.value}>
                            {base.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => loadSample("255", "10")}
                  >
                    255 (dec)
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => loadSample("FF", "16")}
                  >
                    FF (hex)
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => loadSample("11111111", "2")}
                  >
                    11111111 (bin)
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Error State */}
          {inputValue && !conversions && (
            <Card className="border-destructive">
              <CardContent className="p-4 text-destructive">
                Invalid number for the selected base
              </CardContent>
            </Card>
          )}

          {/* Conversions */}
          {conversions && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Conversions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Binary */}
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-muted-foreground">
                      Binary (Base 2)
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyValue(conversions.binary, "binary")}
                    >
                      {copied === "binary" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="font-mono text-xl break-all">
                    <span className="text-muted-foreground">0b</span>
                    {conversions.binary}
                  </div>
                </div>

                {/* Octal */}
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-muted-foreground">
                      Octal (Base 8)
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyValue(conversions.octal, "octal")}
                    >
                      {copied === "octal" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="font-mono text-xl">
                    <span className="text-muted-foreground">0o</span>
                    {conversions.octal}
                  </div>
                </div>

                {/* Decimal */}
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-muted-foreground">
                      Decimal (Base 10)
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyValue(conversions.decimal, "decimal")}
                    >
                      {copied === "decimal" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="font-mono text-xl">
                    {parseInt(conversions.decimal).toLocaleString()}
                  </div>
                </div>

                {/* Hexadecimal */}
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-muted-foreground">
                      Hexadecimal (Base 16)
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyValue(conversions.hex, "hex")}
                    >
                      {copied === "hex" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="font-mono text-xl">
                    <span className="text-muted-foreground">0x</span>
                    {conversions.hex}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reference Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Quick Reference</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Decimal</th>
                      <th className="text-left py-2">Binary</th>
                      <th className="text-left py-2">Octal</th>
                      <th className="text-left py-2">Hex</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {[0, 1, 2, 4, 8, 10, 15, 16, 32, 64, 128, 255, 256].map(
                      (num) => (
                        <tr key={num} className="border-b last:border-0">
                          <td className="py-1">{num}</td>
                          <td className="py-1">{num.toString(2)}</td>
                          <td className="py-1">{num.toString(8)}</td>
                          <td className="py-1">
                            {num.toString(16).toUpperCase()}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
