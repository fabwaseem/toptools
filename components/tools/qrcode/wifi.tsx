"use client";

import { useState, useRef } from "react";
import { Wifi, Download, Copy, Check } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type EncryptionType = "WPA" | "WEP" | "nopass";

export function WifiQR() {
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [encryption, setEncryption] = useState<EncryptionType>("WPA");
  const [hidden, setHidden] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  const generateWifiString = (): string => {
    if (!ssid) return "";

    // Escape special characters
    const escape = (str: string) => {
      return str.replace(/[\\;,:\"]/g, (match) => "\\" + match);
    };

    let wifiString = `WIFI:T:${encryption};S:${escape(ssid)};`;

    if (encryption !== "nopass" && password) {
      wifiString += `P:${escape(password)};`;
    }

    if (hidden) {
      wifiString += "H:true;";
    }

    wifiString += ";";

    return wifiString;
  };

  const wifiString = generateWifiString();

  const downloadQR = () => {
    if (!qrRef.current) return;

    const svg = qrRef.current.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      ctx?.fillRect(0, 0, 400, 400);
      ctx?.drawImage(img, 0, 0, 400, 400);

      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `wifi-${ssid || "network"}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
      toast.success("QR code downloaded");
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const copyWifiString = async () => {
    if (!wifiString) return;
    await navigator.clipboard.writeText(wifiString);
    setCopied(true);
    toast.success("WiFi string copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Form */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Network Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="ssid">Network Name (SSID) *</Label>
                  <Input
                    id="ssid"
                    value={ssid}
                    onChange={(e) => setSsid(e.target.value)}
                    placeholder="MyWiFiNetwork"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label>Security Type</Label>
                  <Select
                    value={encryption}
                    onValueChange={(v) => setEncryption(v as EncryptionType)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WPA">WPA/WPA2/WPA3</SelectItem>
                      <SelectItem value="WEP">WEP</SelectItem>
                      <SelectItem value="nopass">No Password</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {encryption !== "nopass" && (
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <div className="relative mt-1">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <Switch
                    id="hidden"
                    checked={hidden}
                    onCheckedChange={setHidden}
                  />
                  <Label
                    htmlFor="hidden"
                    className="font-normal cursor-pointer"
                  >
                    Hidden network
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* QR Code Preview */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">QR Code</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  ref={qrRef}
                  className="flex items-center justify-center p-8 bg-white rounded-lg"
                >
                  {wifiString ? (
                    <QRCodeSVG
                      value={wifiString}
                      size={200}
                      level="M"
                      includeMargin={true}
                    />
                  ) : (
                    <div className="w-[200px] h-[200px] flex items-center justify-center border-2 border-dashed rounded-lg">
                      <p className="text-muted-foreground text-sm text-center">
                        Enter network details to generate QR code
                      </p>
                    </div>
                  )}
                </div>

                {wifiString && (
                  <div className="flex gap-2 mt-4">
                    <Button onClick={downloadQR} className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button variant="outline" onClick={copyWifiString}>
                      {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">How to Use</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                <li>Enter your WiFi network name (SSID)</li>
                <li>Select the security type (WPA/WPA2 is most common)</li>
                <li>Enter the network password</li>
                <li>Download or print the QR code</li>
                <li>
                  Guests can scan the QR code with their phone camera to connect
                </li>
              </ol>
              <p className="mt-4 text-sm text-muted-foreground">
                <strong>Note:</strong> Most modern smartphones (iOS 11+ and
                Android 10+) can scan WiFi QR codes directly with the camera
                app.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
