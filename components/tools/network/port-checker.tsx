"use client";

import { useState } from "react";
import { Server, Search, Loader2, CheckCircle2, XCircle } from "lucide-react";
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

export function PortChecker() {
  const [host, setHost] = useState("");
  const [port, setPort] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ open: boolean; service?: string } | null>(null);

  const commonPorts = [
    { port: 80, service: "HTTP" },
    { port: 443, service: "HTTPS" },
    { port: 22, service: "SSH" },
    { port: 21, service: "FTP" },
    { port: 25, service: "SMTP" },
    { port: 3306, service: "MySQL" },
    { port: 5432, service: "PostgreSQL" },
    { port: 27017, service: "MongoDB" },
  ];

  const checkPort = async () => {
    if (!host.trim() || !port.trim()) {
      toast.error("Please enter host and port");
      return;
    }

    const portNum = parseInt(port);
    if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
      toast.error("Port must be between 1 and 65535");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // Note: Port checking requires server-side API
      // This is a placeholder implementation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Simulate result (random for demo)
      const isOpen = Math.random() > 0.5;
      const service = commonPorts.find((p) => p.port === portNum)?.service;

      setResult({
        open: isOpen,
        service,
      });

      toast.success(`Port check completed (simulated - requires server API)`);
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Server className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Port Checker
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Check if a port is open on a host
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Port Check</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="host">Host</Label>
                  <Input
                    id="host"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && checkPort()}
                    placeholder="example.com or 192.168.1.1"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="port">Port</Label>
                  <Input
                    id="port"
                    type="number"
                    min="1"
                    max="65535"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    placeholder="80"
                    className="mt-1"
                  />
                </div>
              </div>
              <Button onClick={checkPort} disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-2" />
                )}
                Check Port
              </Button>
            </CardContent>
          </Card>

          {/* Common Ports */}
          <Card>
            <CardHeader>
              <CardTitle>Common Ports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {commonPorts.map((p) => (
                  <Button
                    key={p.port}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPort(p.port.toString());
                      setHost("");
                    }}
                  >
                    {p.port} ({p.service})
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Port Check Result</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  {result.open ? (
                    <>
                      <CheckCircle2 className="h-8 w-8 text-green-500" />
                      <div>
                        <p className="font-bold text-lg text-green-600">Port {port} is OPEN</p>
                        {result.service && (
                          <p className="text-sm text-muted-foreground">Service: {result.service}</p>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-8 w-8 text-red-500" />
                      <div>
                        <p className="font-bold text-lg text-red-600">Port {port} is CLOSED</p>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Port Checker</AlertTitle>
            <AlertDescription>
              Port checking requires server-side API access due to browser security restrictions.
              This tool demonstrates the interface. For production use, implement a backend API
              endpoint that performs TCP port scans.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
