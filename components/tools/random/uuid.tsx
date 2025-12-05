"use client";

import { useState } from "react";
import { Fingerprint, Copy, Check, RefreshCw, Trash2 } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type UUIDVersion = "v4" | "v1";

export function UUIDGenerator() {
  const [count, setCount] = useState("1");
  const [version, setVersion] = useState<UUIDVersion>("v4");
  const [uuids, setUuids] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generateUUID = (): string => {
    if (version === "v4") {
      return crypto.randomUUID();
    } else {
      // Simplified v1-like UUID (not true v1, but timestamp-based)
      const timestamp = Date.now().toString(16);
      const random = Array.from({ length: 12 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join("");
      return `${timestamp.slice(-8)}-${timestamp.slice(-4)}-4${random.slice(0, 3)}-${((Math.random() * 16) | 0).toString(16)}${random.slice(3, 6)}-${random.slice(6)}`;
    }
  };

  const generate = () => {
    const num = parseInt(count) || 1;
    const generated = Array.from({ length: Math.min(num, 100) }, () => generateUUID());
    setUuids(generated);
    toast.success(`Generated ${generated.length} UUID${generated.length !== 1 ? "s" : ""}`);
  };

  const copyUUID = async (uuid: string) => {
    try {
      await navigator.clipboard.writeText(uuid);
      setCopied(true);
      toast.success("UUID copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const copyAll = async () => {
    if (uuids.length === 0) return;
    try {
      await navigator.clipboard.writeText(uuids.join("\n"));
      toast.success("All UUIDs copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setUuids([]);
    setCount("1");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Fingerprint className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                UUID Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate random UUIDs
            </p>
          </div>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Generator Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>UUID Version</Label>
                <Tabs value={version} onValueChange={(v) => setVersion(v as UUIDVersion)}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="v4">UUID v4 (Random)</TabsTrigger>
                    <TabsTrigger value="v1">UUID v1 (Time-based)</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div>
                <Label htmlFor="count">Count (1-100)</Label>
                <Input
                  id="count"
                  type="number"
                  min="1"
                  max="100"
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  className="mt-1"
                />
              </div>

              <Button onClick={generate} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate UUIDs
              </Button>
            </CardContent>
          </Card>

          {/* Generated UUIDs */}
          {uuids.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Generated UUIDs</CardTitle>
                  <div className="flex gap-2">
                    <Button onClick={copyAll} variant="outline" size="sm">
                      <Copy className="h-4 w-4 mr-2" />
                      Copy All
                    </Button>
                    <Button onClick={clear} variant="outline" size="sm">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                  </div>
                </div>
                <CardDescription>{uuids.length} UUID{uuids.length !== 1 ? "s" : ""} generated</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {uuids.map((uuid, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
                    >
                      <code className="font-mono text-sm">{uuid}</code>
                      <Button
                        onClick={() => copyUUID(uuid)}
                        size="icon"
                        variant="ghost"
                      >
                        {copied ? (
                          <Check className="h-4 w-4" />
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
