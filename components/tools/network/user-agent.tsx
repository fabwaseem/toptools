"use client";

import { useState, useEffect } from "react";
import {
  Globe,
  Copy,
  Check,
  RefreshCw,
  Monitor,
  Smartphone,
  Tablet,
  Bot,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface ParsedUA {
  browser: { name: string; version: string };
  os: { name: string; version: string };
  device: { type: string; vendor?: string; model?: string };
  engine: { name: string; version: string };
  isBot: boolean;
  isMobile: boolean;
}

function parseUserAgent(ua: string): ParsedUA {
  const result: ParsedUA = {
    browser: { name: "Unknown", version: "" },
    os: { name: "Unknown", version: "" },
    device: { type: "Desktop" },
    engine: { name: "Unknown", version: "" },
    isBot: false,
    isMobile: false,
  };

  // Detect bot
  if (/bot|crawler|spider|crawling/i.test(ua)) {
    result.isBot = true;
    result.device.type = "Bot";
  }

  // Detect browser
  if (/Firefox\/(\d+[\d.]*)/i.test(ua)) {
    result.browser = { name: "Firefox", version: RegExp.$1 };
    result.engine = { name: "Gecko", version: "" };
  } else if (/Edg\/(\d+[\d.]*)/i.test(ua)) {
    result.browser = { name: "Edge", version: RegExp.$1 };
    result.engine = { name: "Blink", version: "" };
  } else if (/Chrome\/(\d+[\d.]*)/i.test(ua)) {
    result.browser = { name: "Chrome", version: RegExp.$1 };
    result.engine = { name: "Blink", version: "" };
  } else if (/Safari\/(\d+[\d.]*)/i.test(ua) && !/Chrome/i.test(ua)) {
    result.browser = { name: "Safari", version: "" };
    if (/Version\/(\d+[\d.]*)/i.test(ua)) {
      result.browser.version = RegExp.$1;
    }
    result.engine = { name: "WebKit", version: "" };
  } else if (
    /MSIE (\d+[\d.]*)/i.test(ua) ||
    /Trident.*rv:(\d+[\d.]*)/i.test(ua)
  ) {
    result.browser = { name: "Internet Explorer", version: RegExp.$1 };
    result.engine = { name: "Trident", version: "" };
  } else if (/Opera\/(\d+[\d.]*)|OPR\/(\d+[\d.]*)/i.test(ua)) {
    result.browser = { name: "Opera", version: RegExp.$1 || RegExp.$2 };
    result.engine = { name: "Blink", version: "" };
  }

  // Detect OS
  if (/Windows NT (\d+\.\d+)/i.test(ua)) {
    const version = RegExp.$1;
    const versions: Record<string, string> = {
      "10.0": "10/11",
      "6.3": "8.1",
      "6.2": "8",
      "6.1": "7",
      "6.0": "Vista",
      "5.1": "XP",
    };
    result.os = { name: "Windows", version: versions[version] || version };
  } else if (/Mac OS X (\d+[._]\d+)/i.test(ua)) {
    result.os = { name: "macOS", version: RegExp.$1.replace(/_/g, ".") };
  } else if (/Android (\d+[\d.]*)/i.test(ua)) {
    result.os = { name: "Android", version: RegExp.$1 };
    result.isMobile = true;
  } else if (
    /iPhone OS (\d+[._]\d+)/i.test(ua) ||
    /iPad.*OS (\d+[._]\d+)/i.test(ua)
  ) {
    result.os = { name: "iOS", version: RegExp.$1.replace(/_/g, ".") };
    result.isMobile = true;
  } else if (/Linux/i.test(ua)) {
    result.os = { name: "Linux", version: "" };
  } else if (/CrOS/i.test(ua)) {
    result.os = { name: "Chrome OS", version: "" };
  }

  // Detect device type
  if (/Mobile|Android.*Mobile|iPhone/i.test(ua)) {
    result.device.type = "Mobile";
    result.isMobile = true;
  } else if (/iPad|Android(?!.*Mobile)|Tablet/i.test(ua)) {
    result.device.type = "Tablet";
    result.isMobile = true;
  }

  return result;
}

export function UserAgent() {
  const [userAgent, setUserAgent] = useState("");
  const [parsed, setParsed] = useState<ParsedUA | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      const ua = navigator.userAgent;
      setUserAgent(ua);
      setParsed(parseUserAgent(ua));
    }
  }, []);

  const handleParse = () => {
    if (userAgent.trim()) {
      setParsed(parseUserAgent(userAgent));
      toast.success("User agent parsed");
    }
  };

  const handleReset = () => {
    const ua = navigator.userAgent;
    setUserAgent(ua);
    setParsed(parseUserAgent(ua));
    toast.success("Reset to current browser");
  };

  const copyUA = async () => {
    await navigator.clipboard.writeText(userAgent);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const DeviceIcon =
    parsed?.device.type === "Mobile"
      ? Smartphone
      : parsed?.device.type === "Tablet"
      ? Tablet
      : parsed?.isBot
      ? Bot
      : Monitor;

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Label>User Agent String</Label>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={copyUA}>
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleReset}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Textarea
                value={userAgent}
                onChange={(e) => setUserAgent(e.target.value)}
                placeholder="Enter a user agent string to parse..."
                className="min-h-[100px] font-mono text-sm"
              />
              <Button onClick={handleParse} className="mt-4">
                Parse User Agent
              </Button>
            </CardContent>
          </Card>

          {/* Parsed Results */}
          {parsed && (
            <div className="grid gap-6 md:grid-cols-2">
              {/* Device */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <DeviceIcon className="h-5 w-5" />
                    Device
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type</span>
                      <span className="font-medium">{parsed.device.type}</span>
                    </div>
                    <div className="flex gap-2 mt-4">
                      {parsed.isMobile && <Badge>Mobile</Badge>}
                      {parsed.isBot && <Badge variant="secondary">Bot</Badge>}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Browser */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Browser</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name</span>
                      <span className="font-medium">{parsed.browser.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Version</span>
                      <span className="font-medium">
                        {parsed.browser.version || "Unknown"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Operating System */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Operating System</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name</span>
                      <span className="font-medium">{parsed.os.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Version</span>
                      <span className="font-medium">
                        {parsed.os.version || "Unknown"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Rendering Engine */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Rendering Engine</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name</span>
                      <span className="font-medium">{parsed.engine.name}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Common User Agents */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Try Common User Agents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {[
                  {
                    name: "Chrome (Windows)",
                    ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                  },
                  {
                    name: "Safari (macOS)",
                    ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
                  },
                  {
                    name: "Firefox (Linux)",
                    ua: "Mozilla/5.0 (X11; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0",
                  },
                  {
                    name: "iPhone Safari",
                    ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
                  },
                  {
                    name: "Googlebot",
                    ua: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
                  },
                ].map(({ name, ua }) => (
                  <Button
                    key={name}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setUserAgent(ua);
                      setParsed(parseUserAgent(ua));
                    }}
                  >
                    {name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
