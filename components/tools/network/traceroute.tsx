"use client";

import { useState } from "react";
import { Route, Play, Square, Loader2 } from "lucide-react";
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

interface Hop {
  hop: number;
  ip: string;
  hostname?: string;
  time: number;
}

export function Traceroute() {
  const [host, setHost] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [hops, setHops] = useState<Hop[]>([]);

  const trace = async () => {
    if (!host.trim()) {
      toast.error("Please enter a host");
      return;
    }

    setIsRunning(true);
    setHops([]);

    try {
      // Note: Traceroute requires server-side API
      // This is a placeholder implementation
      const maxHops = 15;
      const newHops: Hop[] = [];

      for (let i = 1; i <= maxHops; i++) {
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Simulate hop
        const ip = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
        const time = Math.floor(Math.random() * 50) + 10;

        newHops.push({
          hop: i,
          ip,
          hostname: i === maxHops ? host : `router-${i}.example.com`,
          time,
        });

        setHops([...newHops]);

        if (i === maxHops) break;
      }

      toast.success("Traceroute completed (simulated - requires server API)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const stop = () => {
    setIsRunning(false);
    toast.success("Traceroute stopped");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Route className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Traceroute
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Trace the route packets take to a host
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Traceroute Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="host">Host</Label>
                <Input
                  id="host"
                  value={host}
                  onChange={(e) => setHost(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !isRunning && trace()}
                  placeholder="example.com or 192.168.1.1"
                  className="mt-1"
                />
              </div>
              <div className="flex gap-2">
                {!isRunning ? (
                  <Button onClick={trace} className="flex-1">
                    <Play className="h-4 w-4 mr-2" />
                    Start Traceroute
                  </Button>
                ) : (
                  <Button onClick={stop} variant="destructive" className="flex-1">
                    <Square className="h-4 w-4 mr-2" />
                    Stop
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {hops.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Traceroute Results</CardTitle>
                <CardDescription>
                  {hops.length} hop{hops.length !== 1 ? "s" : ""} found
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {hops.map((hop) => (
                    <div
                      key={hop.hop}
                      className="flex items-center gap-4 p-3 rounded border"
                    >
                      <Badge variant="outline">{hop.hop}</Badge>
                      <div className="flex-1">
                        <p className="font-mono text-sm">{hop.ip}</p>
                        {hop.hostname && (
                          <p className="text-xs text-muted-foreground">{hop.hostname}</p>
                        )}
                      </div>
                      <Badge variant="default">{hop.time}ms</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Traceroute</AlertTitle>
            <AlertDescription>
              Traceroute requires server-side API access due to browser security restrictions.
              This tool demonstrates the interface. For production use, implement a backend API
              endpoint that performs ICMP traceroute operations.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
