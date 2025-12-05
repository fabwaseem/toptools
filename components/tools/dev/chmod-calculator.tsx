"use client";

import { useState, useEffect } from "react";
import { Lock, Copy, Check, Info } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface Permissions {
  owner: { read: boolean; write: boolean; execute: boolean };
  group: { read: boolean; write: boolean; execute: boolean };
  others: { read: boolean; write: boolean; execute: boolean };
}

const COMMON_PERMISSIONS = [
  { name: "755", desc: "rwxr-xr-x (Common for directories)", value: "755" },
  { name: "644", desc: "rw-r--r-- (Common for files)", value: "644" },
  { name: "777", desc: "rwxrwxrwx (Full permissions)", value: "777" },
  { name: "700", desc: "rwx------ (Owner only)", value: "700" },
  { name: "600", desc: "rw------- (Private file)", value: "600" },
  { name: "666", desc: "rw-rw-rw- (Read/write all)", value: "666" },
  { name: "400", desc: "r-------- (Read-only owner)", value: "400" },
  { name: "444", desc: "r--r--r-- (Read-only all)", value: "444" },
];

export function ChmodCalculator() {
  const [permissions, setPermissions] = useState<Permissions>({
    owner: { read: true, write: true, execute: false },
    group: { read: true, write: false, execute: false },
    others: { read: true, write: false, execute: false },
  });
  const [octal, setOctal] = useState("644");
  const [symbolic, setSymbolic] = useState("rw-r--r--");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Calculate octal and symbolic from permissions
    const calcValue = (p: {
      read: boolean;
      write: boolean;
      execute: boolean;
    }) => {
      return (p.read ? 4 : 0) + (p.write ? 2 : 0) + (p.execute ? 1 : 0);
    };

    const calcSymbolic = (p: {
      read: boolean;
      write: boolean;
      execute: boolean;
    }) => {
      return (
        (p.read ? "r" : "-") + (p.write ? "w" : "-") + (p.execute ? "x" : "-")
      );
    };

    const newOctal =
      "" +
      calcValue(permissions.owner) +
      calcValue(permissions.group) +
      calcValue(permissions.others);

    const newSymbolic =
      calcSymbolic(permissions.owner) +
      calcSymbolic(permissions.group) +
      calcSymbolic(permissions.others);

    setOctal(newOctal);
    setSymbolic(newSymbolic);
  }, [permissions]);

  const updatePermission = (
    role: keyof Permissions,
    perm: "read" | "write" | "execute",
    value: boolean
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [perm]: value,
      },
    }));
  };

  const parseOctal = (value: string) => {
    if (!/^[0-7]{3,4}$/.test(value)) return;

    const digits = value.slice(-3);
    const [o, g, others] = digits.split("").map(Number);

    setPermissions({
      owner: {
        read: (o & 4) !== 0,
        write: (o & 2) !== 0,
        execute: (o & 1) !== 0,
      },
      group: {
        read: (g & 4) !== 0,
        write: (g & 2) !== 0,
        execute: (g & 1) !== 0,
      },
      others: {
        read: (others & 4) !== 0,
        write: (others & 2) !== 0,
        execute: (others & 1) !== 0,
      },
    });
  };

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const applyPreset = (value: string) => {
    parseOctal(value);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Results */}
          <Card className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border-orange-500/20">
            <CardContent className="p-6">
              <div className="grid gap-6 sm:grid-cols-2 text-center">
                <div>
                  <Label className="text-sm text-muted-foreground">Octal</Label>
                  <div className="flex items-center justify-center gap-2 mt-1">
                    <Input
                      value={octal}
                      onChange={(e) => parseOctal(e.target.value)}
                      className="text-3xl font-mono font-bold text-center w-32 h-14"
                      maxLength={4}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copy(`chmod ${octal}`)}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">
                    Symbolic
                  </Label>
                  <div className="flex items-center justify-center gap-2 mt-1">
                    <p className="text-3xl font-mono font-bold h-14 flex items-center">
                      {symbolic}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copy(symbolic)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Permission Grid */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Permissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-sm text-muted-foreground">
                      <th className="text-left py-2 px-4"></th>
                      <th className="text-center py-2 px-4">Read (r=4)</th>
                      <th className="text-center py-2 px-4">Write (w=2)</th>
                      <th className="text-center py-2 px-4">Execute (x=1)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(["owner", "group", "others"] as const).map((role) => (
                      <tr key={role} className="border-t">
                        <td className="py-4 px-4 font-medium capitalize">
                          {role}
                        </td>
                        {(["read", "write", "execute"] as const).map((perm) => (
                          <td key={perm} className="text-center py-4 px-4">
                            <Switch
                              checked={permissions[role][perm]}
                              onCheckedChange={(value) =>
                                updatePermission(role, perm, value)
                              }
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Common Presets */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Common Permissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2">
                {COMMON_PERMISSIONS.map((preset) => (
                  <Button
                    key={preset.value}
                    variant="outline"
                    className="justify-start h-auto py-2"
                    onClick={() => applyPreset(preset.value)}
                  >
                    <div className="text-left">
                      <p className="font-mono font-bold">{preset.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {preset.desc}
                      </p>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Command Examples */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5" />
                Usage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-muted rounded-lg font-mono text-sm">
                <p className="text-muted-foreground mb-1">
                  # Apply to single file
                </p>
                <p>chmod {octal} filename</p>
              </div>
              <div className="p-3 bg-muted rounded-lg font-mono text-sm">
                <p className="text-muted-foreground mb-1">
                  # Apply recursively to directory
                </p>
                <p>chmod -R {octal} directory/</p>
              </div>
              <div className="p-3 bg-muted rounded-lg font-mono text-sm">
                <p className="text-muted-foreground mb-1">
                  # Symbolic notation
                </p>
                <p>
                  chmod u=
                  {permissions.owner.read ? "r" : ""}
                  {permissions.owner.write ? "w" : ""}
                  {permissions.owner.execute ? "x" : ""},g=
                  {permissions.group.read ? "r" : ""}
                  {permissions.group.write ? "w" : ""}
                  {permissions.group.execute ? "x" : ""},o=
                  {permissions.others.read ? "r" : ""}
                  {permissions.others.write ? "w" : ""}
                  {permissions.others.execute ? "x" : ""} filename
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
