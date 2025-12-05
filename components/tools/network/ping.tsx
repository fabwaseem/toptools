"use client";

import { useState } from "react";
import { Activity, Play, Square, Loader2 } from "lucide-react";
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

interface PingResult {
  sequence: number;
  time: number;
  success: boolean;
}

export function PingTool() {
  const [host, setHost] = useState("");
  const [count, setCount] = useState("4");
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<PingResult[]>([]);
  const [stats, setStats] = useState<{ sent: number; received: number; lost: number; avgTime: number } | null>(null);

  const ping = async () => {
    if (!host.trim()) {
      toast.error("Please enter a host");
      return;
    }

    setIsRunning(true);
    setResults([]);
    setStats(null);

    const numCount = parseInt(count) || 4;
    const newResults: PingResult[] = [];

    try {
      for (let i = 0; i < numCount; i++) {
        // Note: Ping requires server-side API
        // Simulate ping with random latency
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const success = Math.random() > 0.1; // 90% success rate
        const time = success ? Math.floor(Math.random() * 50) + 10 : 0;

        newResults.push({
          sequence: i + 1,
          time,
          success,
        });

        setResults([...newResults]);
      }

      const sent = newResults.length;
      const received = newResults.filter((r) => r.success).length;
      const lost = sent - received;
      const avgTime = received > 0
        ? Math.round(newResults.filter((r) => r.success).reduce((sum, r) => sum + r.time, 0) / received)
        : 0;

      setStats({ sent, received, lost, avgTime });
      toast.success("Ping completed (simulated - requires server API)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const stop = () => {
    setIsRunning(false);
    toast.success("Ping stopped");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Activity className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Ping Tool
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Test connectivity and latency
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Ping Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="host">Host</Label>
                  <Input
                    id="host"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !isRunning && ping()}
                    placeholder="example.com or 192.168.1.1"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="count">Count</Label>
                  <Input
                    id="count"
                    type="number"
                    min="1"
                    max="20"
                    value={count}
                    onChange={(e) => setCount(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                {!isRunning ? (
                  <Button onClick={ping} className="flex-1">
                    <Play className="h-4 w-4 mr-2" />
                    Start Ping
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
          {results.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Ping Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {results.map((result) => (
                    <div
                      key={result.sequence}
                      className="flex items-center justify-between p-2 rounded border"
                    >
                      <span className="text-sm">
                        Reply from {host}: sequence={result.sequence}
                      </span>
                      {result.success ? (
                        <Badge variant="default">
                          time={result.time}ms
                        </Badge>
                      ) : (
                        <Badge variant="destructive">Request timeout</Badge>
                      )}
                    </div>
                  ))}
                </div>

                {stats && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="grid grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-xs text-muted-foreground">Sent</p>
                        <p className="text-lg font-bold">{stats.sent}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Received</p>
                        <p className="text-lg font-bold text-green-600">{stats.received}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Lost</p>
                        <p className="text-lg font-bold text-red-600">{stats.lost}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Avg Time</p>
                        <p className="text-lg font-bold">{stats.avgTime}ms</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Ping Tool</AlertTitle>
            <AlertDescription>
              Ping requires server-side API access due to browser security restrictions.
              This tool demonstrates the interface. For production use, implement a backend
              API endpoint that performs ICMP ping operations.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
