"use client";

import { useState, useMemo } from "react";
import { Search, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

const HASH_PATTERNS: Array<{ pattern: RegExp; name: string; length: number }> = [
  { pattern: /^[a-f0-9]{32}$/i, name: "MD5", length: 32 },
  { pattern: /^[a-f0-9]{40}$/i, name: "SHA-1", length: 40 },
  { pattern: /^[a-f0-9]{56}$/i, name: "SHA-224", length: 56 },
  { pattern: /^[a-f0-9]{64}$/i, name: "SHA-256", length: 64 },
  { pattern: /^[a-f0-9]{96}$/i, name: "SHA-384", length: 96 },
  { pattern: /^[a-f0-9]{128}$/i, name: "SHA-512", length: 128 },
  { pattern: /^\$2[ayb]\$[0-9]{2}\$[a-zA-Z0-9./]{53}$/, name: "bcrypt", length: 60 },
  { pattern: /^\$pbkdf2-sha256\$/, name: "PBKDF2-SHA256", length: 0 },
  { pattern: /^\$argon2/, name: "Argon2", length: 0 },
];

export function HashIdentifier() {
  const [hashInput, setHashInput] = useState("");
  const [copied, setCopied] = useState(false);

  const identified = useMemo(() => {
    if (!hashInput.trim()) return null;

    const trimmed = hashInput.trim();
    const matches = HASH_PATTERNS.filter(({ pattern }) => pattern.test(trimmed));

    if (matches.length === 0) {
      return {
        possible: [],
        length: trimmed.length,
        isHex: /^[a-f0-9]+$/i.test(trimmed),
      };
    }

    return {
      possible: matches,
      length: trimmed.length,
      isHex: /^[a-f0-9]+$/i.test(trimmed),
    };
  }, [hashInput]);

  const copyHash = async () => {
    if (!hashInput) return;
    try {
      await navigator.clipboard.writeText(hashInput);
      setCopied(true);
      toast.success("Hash copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Search className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Hash Identifier
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Identify the type of a hash
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Hash Input</CardTitle>
              <CardDescription>Enter a hash to identify</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={hashInput}
                  onChange={(e) => setHashInput(e.target.value)}
                  placeholder="Enter hash..."
                  className="font-mono"
                />
                <Button onClick={copyHash} variant="outline">
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {identified && hashInput && (
            <Card>
              <CardHeader>
                <CardTitle>Identification Result</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {identified.possible.length > 0 ? (
                  <>
                    <div>
                      <Label>Possible Hash Types:</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {identified.possible.map((match, i) => (
                          <Badge key={i} variant="default" className="text-lg px-3 py-1">
                            {match.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Hash Length: {identified.length} characters</p>
                      <p className="text-sm text-muted-foreground">
                        Format: {identified.isHex ? "Hexadecimal" : "Mixed"}
                      </p>
                    </div>
                  </>
                ) : (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Unknown Hash Type</AlertTitle>
                    <AlertDescription>
                      Could not identify this hash. Length: {identified.length} characters.
                      {identified.isHex && " It appears to be hexadecimal."}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}

          {/* Reference */}
          <Card>
            <CardHeader>
              <CardTitle>Common Hash Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2">
                {HASH_PATTERNS.map((hash, i) => (
                  <div key={i} className="p-2 rounded bg-muted/50">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{hash.name}</span>
                      {hash.length > 0 && (
                        <Badge variant="outline">{hash.length} chars</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
