"use client";

import { useState, useEffect } from "react";
import {
  Globe,
  Copy,
  Check,
  RefreshCw,
  MapPin,
  Clock,
  Wifi,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface IPInfo {
  ip: string;
  city?: string;
  region?: string;
  country?: string;
  country_name?: string;
  postal?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  org?: string;
  asn?: string;
}

export function MyIP() {
  const [ipInfo, setIpInfo] = useState<IPInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const fetchIPInfo = async () => {
    setLoading(true);
    setError(null);

    try {
      // Using ipapi.co for IP info (free tier)
      const response = await fetch("https://ipapi.co/json/");
      if (!response.ok) throw new Error("Failed to fetch IP info");

      const data = await response.json();
      setIpInfo(data);
    } catch (e: any) {
      setError(e.message || "Failed to get IP information");
      // Fallback to just getting IP
      try {
        const fallback = await fetch("https://api.ipify.org?format=json");
        const data = await fallback.json();
        setIpInfo({ ip: data.ip });
      } catch {
        setError("Could not determine IP address");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIPInfo();
  }, []);

  const copyToClipboard = async (text: string, type: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Main IP Display */}
          <Card className="border-primary/20">
            <CardContent className="p-8">
              {loading ? (
                <div className="text-center py-8">
                  <RefreshCw className="h-8 w-8 mx-auto animate-spin text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">
                    Detecting your IP address...
                  </p>
                </div>
              ) : error && !ipInfo ? (
                <div className="text-center py-8">
                  <p className="text-destructive">{error}</p>
                  <Button onClick={fetchIPInfo} className="mt-4">
                    Try Again
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    Your Public IP Address
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <p className="text-4xl sm:text-5xl font-mono font-bold">
                      {ipInfo?.ip}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        ipInfo?.ip && copyToClipboard(ipInfo.ip, "ip")
                      }
                    >
                      {copied === "ip" ? (
                        <Check className="h-5 w-5 text-emerald-500" />
                      ) : (
                        <Copy className="h-5 w-5" />
                      )}
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={fetchIPInfo}
                    className="mt-4"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Location Info */}
          {ipInfo && (ipInfo.city || ipInfo.country) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {ipInfo.city && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground">City</p>
                      <p className="font-medium">{ipInfo.city}</p>
                    </div>
                  )}
                  {ipInfo.region && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground">Region</p>
                      <p className="font-medium">{ipInfo.region}</p>
                    </div>
                  )}
                  {(ipInfo.country_name || ipInfo.country) && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground">Country</p>
                      <p className="font-medium">
                        {ipInfo.country_name || ipInfo.country}
                      </p>
                    </div>
                  )}
                  {ipInfo.postal && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground">
                        Postal Code
                      </p>
                      <p className="font-medium">{ipInfo.postal}</p>
                    </div>
                  )}
                  {ipInfo.latitude && ipInfo.longitude && (
                    <div className="p-3 rounded-lg bg-muted/50 sm:col-span-2">
                      <p className="text-xs text-muted-foreground">
                        Coordinates
                      </p>
                      <p className="font-medium font-mono">
                        {ipInfo.latitude.toFixed(4)},{" "}
                        {ipInfo.longitude.toFixed(4)}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Network Info */}
          {ipInfo && (ipInfo.org || ipInfo.timezone) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wifi className="h-4 w-4" />
                  Network Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {ipInfo.org && (
                    <div className="p-3 rounded-lg bg-muted/50 sm:col-span-2">
                      <p className="text-xs text-muted-foreground">
                        Internet Provider (ISP)
                      </p>
                      <p className="font-medium">{ipInfo.org}</p>
                    </div>
                  )}
                  {ipInfo.timezone && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground">Timezone</p>
                      <p className="font-medium">{ipInfo.timezone}</p>
                    </div>
                  )}
                  {ipInfo.asn && (
                    <div className="p-3 rounded-lg bg-muted/50">
                      <p className="text-xs text-muted-foreground">ASN</p>
                      <p className="font-medium font-mono">{ipInfo.asn}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">About IP Addresses</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                Your <strong>public IP address</strong> is assigned by your
                Internet Service Provider (ISP) and is visible to websites you
                visit.
              </p>
              <p>
                This is different from your{" "}
                <strong>private/local IP address</strong> (usually 192.168.x.x
                or 10.x.x.x) which is used within your home network.
              </p>
              <p>
                IP location data is approximate and based on ISP registration,
                not your exact physical location.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
