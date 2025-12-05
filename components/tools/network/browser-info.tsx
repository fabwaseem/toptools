"use client";

import { useState, useEffect } from "react";
import {
  Monitor,
  Copy,
  Check,
  RefreshCw,
  Cpu,
  HardDrive,
  Wifi,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface BrowserInfo {
  userAgent: string;
  platform: string;
  language: string;
  languages: string[];
  cookiesEnabled: boolean;
  doNotTrack: string | null;
  online: boolean;
  screenWidth: number;
  screenHeight: number;
  screenColorDepth: number;
  screenPixelRatio: number;
  windowWidth: number;
  windowHeight: number;
  timezone: string;
  timezoneOffset: number;
  touchSupport: boolean;
  maxTouchPoints: number;
  hardwareConcurrency: number;
  deviceMemory?: number;
  connectionType?: string;
  connectionSpeed?: string;
  vendor: string;
  plugins: string[];
}

export function BrowserInfo() {
  const [info, setInfo] = useState<BrowserInfo | null>(null);
  const [copied, setCopied] = useState(false);

  const collectInfo = () => {
    if (typeof window === "undefined") return;

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { effectiveType?: string; downlink?: number };
    };

    const browserInfo: BrowserInfo = {
      userAgent: nav.userAgent,
      platform: nav.platform,
      language: nav.language,
      languages: [...nav.languages],
      cookiesEnabled: nav.cookieEnabled,
      doNotTrack: nav.doNotTrack,
      online: nav.onLine,
      screenWidth: screen.width,
      screenHeight: screen.height,
      screenColorDepth: screen.colorDepth,
      screenPixelRatio: window.devicePixelRatio,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: new Date().getTimezoneOffset(),
      touchSupport: "ontouchstart" in window || nav.maxTouchPoints > 0,
      maxTouchPoints: nav.maxTouchPoints,
      hardwareConcurrency: nav.hardwareConcurrency,
      deviceMemory: nav.deviceMemory,
      connectionType: nav.connection?.effectiveType,
      connectionSpeed: nav.connection?.downlink
        ? `${nav.connection.downlink} Mbps`
        : undefined,
      vendor: nav.vendor,
      plugins: Array.from(nav.plugins).map((p) => p.name),
    };

    setInfo(browserInfo);
  };

  useEffect(() => {
    collectInfo();

    const handleResize = () => collectInfo();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const copyAllInfo = async () => {
    if (!info) return;
    const text = JSON.stringify(info, null, 2);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Browser info copied");
    setTimeout(() => setCopied(false), 2000);
  };

  if (!info) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading browser information...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Actions */}
          <Card>
            <CardContent className="p-6">
              <div className="flex gap-4">
                <Button onClick={collectInfo}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
                <Button variant="outline" onClick={copyAllInfo}>
                  {copied ? (
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4 mr-2" />
                  )}
                  Copy All
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Info Cards */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Display */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  Display
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow
                  label="Screen Resolution"
                  value={`${info.screenWidth} × ${info.screenHeight}`}
                />
                <InfoRow
                  label="Window Size"
                  value={`${info.windowWidth} × ${info.windowHeight}`}
                />
                <InfoRow
                  label="Pixel Ratio"
                  value={`${info.screenPixelRatio}x`}
                />
                <InfoRow
                  label="Color Depth"
                  value={`${info.screenColorDepth}-bit`}
                />
                <InfoRow
                  label="Touch Support"
                  value={
                    <Badge
                      variant={info.touchSupport ? "default" : "secondary"}
                    >
                      {info.touchSupport
                        ? `Yes (${info.maxTouchPoints} points)`
                        : "No"}
                    </Badge>
                  }
                />
              </CardContent>
            </Card>

            {/* Hardware */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Cpu className="h-5 w-5" />
                  Hardware
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow label="Platform" value={info.platform} />
                <InfoRow
                  label="CPU Cores"
                  value={`${info.hardwareConcurrency} cores`}
                />
                {info.deviceMemory && (
                  <InfoRow
                    label="Device Memory"
                    value={`${info.deviceMemory} GB`}
                  />
                )}
              </CardContent>
            </Card>

            {/* Network */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wifi className="h-5 w-5" />
                  Network
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow
                  label="Status"
                  value={
                    <Badge variant={info.online ? "default" : "destructive"}>
                      {info.online ? "Online" : "Offline"}
                    </Badge>
                  }
                />
                {info.connectionType && (
                  <InfoRow
                    label="Connection Type"
                    value={info.connectionType.toUpperCase()}
                  />
                )}
                {info.connectionSpeed && (
                  <InfoRow
                    label="Connection Speed"
                    value={info.connectionSpeed}
                  />
                )}
              </CardContent>
            </Card>

            {/* Time & Location */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Time & Location
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow label="Timezone" value={info.timezone} />
                <InfoRow
                  label="UTC Offset"
                  value={`${-info.timezoneOffset / 60} hours`}
                />
                <InfoRow label="Language" value={info.language} />
                <InfoRow
                  label="All Languages"
                  value={info.languages.join(", ")}
                />
              </CardContent>
            </Card>

            {/* Privacy */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <HardDrive className="h-5 w-5" />
                  Privacy & Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow
                  label="Cookies"
                  value={
                    <Badge
                      variant={info.cookiesEnabled ? "default" : "secondary"}
                    >
                      {info.cookiesEnabled ? "Enabled" : "Disabled"}
                    </Badge>
                  }
                />
                <InfoRow
                  label="Do Not Track"
                  value={
                    info.doNotTrack === "1"
                      ? "Enabled"
                      : info.doNotTrack === "0"
                      ? "Disabled"
                      : "Not Set"
                  }
                />
                <InfoRow label="Vendor" value={info.vendor || "Unknown"} />
              </CardContent>
            </Card>

            {/* Plugins */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Browser Plugins</CardTitle>
              </CardHeader>
              <CardContent>
                {info.plugins.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {info.plugins.map((plugin, i) => (
                      <Badge key={i} variant="secondary">
                        {plugin}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No plugins detected
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* User Agent */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">User Agent</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-sm bg-muted p-4 rounded-lg break-all">
                {info.userAgent}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className="font-medium text-sm">{value}</span>
    </div>
  );
}
