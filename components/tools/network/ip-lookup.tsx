"use client";

import { useState } from "react";
import { Globe, Search, Loader2, Copy, Check } from "lucide-react";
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

interface IPInfo {
  ip: string;
  country?: string;
  region?: string;
  city?: string;
  isp?: string;
  timezone?: string;
}

export function IPAddressLookup() {
  const [ip, setIp] = useState("");
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<IPInfo | null>(null);
  const [copied, setCopied] = useState(false);

  const lookup = async () => {
    if (!ip.trim()) {
      toast.error("Please enter an IP address");
      return;
    }

    setLoading(true);
    setInfo(null);

    try {
      // Note: IP lookup requires server-side API or third-party service
      // This is a placeholder implementation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Placeholder response
      setInfo({
        ip: ip.trim(),
        country: "United States",
        region: "California",
        city: "San Francisco",
        isp: "Example ISP",
        timezone: "America/Los_Angeles",
      });

      toast.success("IP lookup completed (placeholder - requires API)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyInfo = async () => {
    if (!info) return;
    const text = Object.entries(info)
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Info copied");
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
              <Globe className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                IP Address Lookup
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Get geolocation info for any IP
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>IP Address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={ip}
                  onChange={(e) => setIp(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && lookup()}
                  placeholder="192.168.1.1"
                  className="flex-1"
                />
                <Button onClick={lookup} disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}
                  Lookup
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {info && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>IP Information</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyInfo}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-2" />
                    ) : (
                      <Copy className="h-4 w-4 mr-2" />
                    )}
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">IP Address</Label>
                    <p className="font-medium font-mono">{info.ip}</p>
                  </div>
                  {info.country && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Country</Label>
                      <p className="font-medium">{info.country}</p>
                    </div>
                  )}
                  {info.region && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Region</Label>
                      <p className="font-medium">{info.region}</p>
                    </div>
                  )}
                  {info.city && (
                    <div>
                      <Label className="text-xs text-muted-foreground">City</Label>
                      <p className="font-medium">{info.city}</p>
                    </div>
                  )}
                  {info.isp && (
                    <div>
                      <Label className="text-xs text-muted-foreground">ISP</Label>
                      <p className="font-medium">{info.isp}</p>
                    </div>
                  )}
                  {info.timezone && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Timezone</Label>
                      <p className="font-medium">{info.timezone}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About IP Lookup</AlertTitle>
            <AlertDescription>
              IP geolocation requires a third-party API service or server-side processing.
              This tool demonstrates the interface. For production use, integrate with a
              service like ipapi.co, ip-api.com, or implement server-side lookup.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
