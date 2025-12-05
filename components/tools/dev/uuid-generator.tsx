"use client";

import { useState, useCallback } from "react";
import { Fingerprint, Copy, Check, RefreshCw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type UUIDVersion = "v4" | "v1" | "nil";

export function UUIDGenerator() {
  const [uuids, setUuids] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [version, setVersion] = useState<UUIDVersion>("v4");
  const [uppercase, setUppercase] = useState(false);
  const [noBraces, setNoBraces] = useState(true);
  const [noHyphens, setNoHyphens] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // UUID v4 generator (random)
  const generateV4 = (): string => {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  // UUID v1-like generator (timestamp-based, simplified)
  const generateV1 = (): string => {
    const now = Date.now();
    const timeHex = now.toString(16).padStart(12, "0");
    const timeLow = timeHex.slice(-8);
    const timeMid = timeHex.slice(-12, -8);
    const timeHigh = "1" + timeHex.slice(0, 3);
    const clockSeq = ((Math.random() * 0x3fff) | 0x8000)
      .toString(16)
      .padStart(4, "0");
    const node = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 256)
        .toString(16)
        .padStart(2, "0")
    ).join("");
    return `${timeLow}-${timeMid}-${timeHigh}-${clockSeq}-${node}`;
  };

  // Nil UUID
  const generateNil = (): string => {
    return "00000000-0000-0000-0000-000000000000";
  };

  const formatUUID = useCallback(
    (uuid: string): string => {
      let formatted = uuid;
      if (uppercase) formatted = formatted.toUpperCase();
      if (noHyphens) formatted = formatted.replace(/-/g, "");
      if (!noBraces) formatted = `{${formatted}}`;
      return formatted;
    },
    [uppercase, noHyphens, noBraces]
  );

  const generateUUIDs = useCallback(() => {
    const newUuids: string[] = [];
    for (let i = 0; i < count; i++) {
      let uuid: string;
      switch (version) {
        case "v1":
          uuid = generateV1();
          break;
        case "nil":
          uuid = generateNil();
          break;
        default:
          uuid = generateV4();
      }
      newUuids.push(formatUUID(uuid));
    }
    setUuids(newUuids);
    toast.success(`Generated ${count} UUID${count > 1 ? "s" : ""}`);
  }, [count, version, formatUUID]);

  const copyToClipboard = async (uuid: string) => {
    await navigator.clipboard.writeText(uuid);
    setCopiedId(uuid);
    toast.success("UUID copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyAllToClipboard = async () => {
    await navigator.clipboard.writeText(uuids.join("\n"));
    toast.success("All UUIDs copied to clipboard");
  };

  const clearAll = () => {
    setUuids([]);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-6 sm:grid-cols-2">
                {/* Version */}
                <div className="space-y-2">
                  <Label>UUID Version</Label>
                  <Select
                    value={version}
                    onValueChange={(v) => setVersion(v as UUIDVersion)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="v4">Version 4 (Random)</SelectItem>
                      <SelectItem value="v1">
                        Version 1 (Timestamp-based)
                      </SelectItem>
                      <SelectItem value="nil">Nil UUID</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {version === "v4" &&
                      "Most common, uses random numbers for uniqueness"}
                    {version === "v1" &&
                      "Based on timestamp and MAC address (simulated)"}
                    {version === "nil" && "All zeros, represents no value"}
                  </p>
                </div>

                {/* Count */}
                <div className="space-y-2">
                  <Label>Number of UUIDs</Label>
                  <Input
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
                  />
                  <p className="text-xs text-muted-foreground">
                    Generate up to 100 UUIDs at once
                  </p>
                </div>
              </div>

              {/* Format Options */}
              <div className="mt-6 pt-6 border-t">
                <Label className="mb-4 block">Format Options</Label>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="uppercase"
                      className="font-normal cursor-pointer"
                    >
                      Uppercase
                    </Label>
                    <Switch
                      id="uppercase"
                      checked={uppercase}
                      onCheckedChange={setUppercase}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="no-braces"
                      className="font-normal cursor-pointer"
                    >
                      No Braces
                    </Label>
                    <Switch
                      id="no-braces"
                      checked={noBraces}
                      onCheckedChange={setNoBraces}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="no-hyphens"
                      className="font-normal cursor-pointer"
                    >
                      No Hyphens
                    </Label>
                    <Switch
                      id="no-hyphens"
                      checked={noHyphens}
                      onCheckedChange={setNoHyphens}
                    />
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <Button onClick={generateUUIDs} size="lg" className="w-full mt-6">
                <RefreshCw className="mr-2 h-4 w-4" />
                Generate UUID{count > 1 ? "s" : ""}
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {uuids.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">
                  Generated UUIDs ({uuids.length})
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyAllToClipboard}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy All
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clearAll}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {uuids.map((uuid, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 group hover:bg-muted transition-colors"
                    >
                      <span className="text-xs text-muted-foreground w-8">
                        {index + 1}.
                      </span>
                      <code className="flex-1 font-mono text-sm break-all">
                        {uuid}
                      </code>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => copyToClipboard(uuid)}
                      >
                        {copiedId === uuid ? (
                          <Check className="h-4 w-4 text-emerald-500" />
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

          {/* Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">About UUIDs</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-3">
              <p>
                A <strong>UUID</strong> (Universally Unique Identifier) is a
                128-bit number used to uniquely identify information in computer
                systems. They are also known as GUIDs (Globally Unique
                Identifiers).
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="font-medium text-foreground">
                    UUID v4 (Random)
                  </p>
                  <p className="text-xs">
                    Uses random or pseudo-random numbers. Most commonly used
                    version with extremely low collision probability.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-foreground">
                    UUID v1 (Timestamp)
                  </p>
                  <p className="text-xs">
                    Based on the current timestamp and MAC address. Useful when
                    you need time-ordered identifiers.
                  </p>
                </div>
              </div>
              <p className="text-xs">
                The probability of generating two identical UUIDs v4 is about 1
                in 2^122, making collisions practically impossible.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
