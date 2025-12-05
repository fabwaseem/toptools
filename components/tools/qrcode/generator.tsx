"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { QrCode, Download, Copy, Check, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import QRCodeLib from "qrcode";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type QRType = "url" | "text" | "email" | "phone" | "sms";

export function QRGenerator() {
  const [qrType, setQrType] = useState<QRType>("url");
  const [inputValue, setInputValue] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [smsMessage, setSmsMessage] = useState("");
  const [qrSize, setQrSize] = useState(256);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateQRData = useCallback(() => {
    switch (qrType) {
      case "url":
        return inputValue;
      case "text":
        return inputValue;
      case "email":
        let emailUrl = `mailto:${inputValue}`;
        const params: string[] = [];
        if (emailSubject)
          params.push(`subject=${encodeURIComponent(emailSubject)}`);
        if (emailBody) params.push(`body=${encodeURIComponent(emailBody)}`);
        if (params.length) emailUrl += `?${params.join("&")}`;
        return emailUrl;
      case "phone":
        return `tel:${inputValue}`;
      case "sms":
        return smsMessage
          ? `sms:${inputValue}?body=${encodeURIComponent(smsMessage)}`
          : `sms:${inputValue}`;
      default:
        return inputValue;
    }
  }, [qrType, inputValue, emailSubject, emailBody, smsMessage]);

  const generateQR = useCallback(async () => {
    const data = generateQRData();
    if (!data.trim()) {
      toast.error("Please enter content for the QR code");
      return;
    }

    try {
      const dataUrl = await QRCodeLib.toDataURL(data, {
        width: qrSize,
        margin: 2,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: "M",
      });
      setQrDataUrl(dataUrl);
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate QR code");
    }
  }, [generateQRData, qrSize, fgColor, bgColor]);

  // Auto-generate when inputs change
  useEffect(() => {
    const data = generateQRData();
    if (data.trim()) {
      generateQR();
    }
  }, [generateQRData, generateQR]);

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.download = "qrcode.png";
    link.href = qrDataUrl;
    link.click();
    toast.success("QR code downloaded");
  };

  const copyQR = async () => {
    if (!qrDataUrl) return;
    try {
      const response = await fetch(qrDataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      toast.success("QR code copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy QR code");
    }
  };

  const getPlaceholder = () => {
    switch (qrType) {
      case "url":
        return "https://example.com";
      case "text":
        return "Enter your text here...";
      case "email":
        return "email@example.com";
      case "phone":
        return "+1234567890";
      case "sms":
        return "+1234567890";
    }
  };

  const getInputLabel = () => {
    switch (qrType) {
      case "url":
        return "Website URL";
      case "text":
        return "Text Content";
      case "email":
        return "Email Address";
      case "phone":
        return "Phone Number";
      case "sms":
        return "Phone Number";
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Input Section */}
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-6">
                  {/* QR Type Tabs */}
                  <Tabs
                    value={qrType}
                    onValueChange={(v) => {
                      setQrType(v as QRType);
                      setInputValue("");
                    }}
                  >
                    <TabsList className="grid grid-cols-5 w-full">
                      <TabsTrigger value="url">URL</TabsTrigger>
                      <TabsTrigger value="text">Text</TabsTrigger>
                      <TabsTrigger value="email">Email</TabsTrigger>
                      <TabsTrigger value="phone">Phone</TabsTrigger>
                      <TabsTrigger value="sms">SMS</TabsTrigger>
                    </TabsList>

                    <TabsContent value="url" className="mt-4">
                      <div className="space-y-2">
                        <Label>{getInputLabel()}</Label>
                        <Input
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder={getPlaceholder()}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="text" className="mt-4">
                      <div className="space-y-2">
                        <Label>{getInputLabel()}</Label>
                        <Textarea
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder={getPlaceholder()}
                          className="min-h-[100px]"
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="email" className="mt-4 space-y-4">
                      <div className="space-y-2">
                        <Label>{getInputLabel()}</Label>
                        <Input
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder={getPlaceholder()}
                          type="email"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Subject (optional)</Label>
                        <Input
                          value={emailSubject}
                          onChange={(e) => setEmailSubject(e.target.value)}
                          placeholder="Email subject"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Body (optional)</Label>
                        <Textarea
                          value={emailBody}
                          onChange={(e) => setEmailBody(e.target.value)}
                          placeholder="Email body"
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="phone" className="mt-4">
                      <div className="space-y-2">
                        <Label>{getInputLabel()}</Label>
                        <Input
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder={getPlaceholder()}
                          type="tel"
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="sms" className="mt-4 space-y-4">
                      <div className="space-y-2">
                        <Label>{getInputLabel()}</Label>
                        <Input
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder={getPlaceholder()}
                          type="tel"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Message (optional)</Label>
                        <Textarea
                          value={smsMessage}
                          onChange={(e) => setSmsMessage(e.target.value)}
                          placeholder="SMS message"
                        />
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Customization */}
              <Card>
                <CardContent className="p-6 space-y-6">
                  <h3 className="font-semibold">Customize</h3>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Size</Label>
                      <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded">
                        {qrSize}px
                      </span>
                    </div>
                    <Slider
                      value={[qrSize]}
                      onValueChange={(v) => setQrSize(v[0])}
                      min={128}
                      max={512}
                      step={32}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Foreground Color</Label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          className="h-10 w-14 rounded border cursor-pointer"
                        />
                        <Input
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          className="font-mono"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Background Color</Label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="h-10 w-14 rounded border cursor-pointer"
                        />
                        <Input
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Preview Section */}
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-col items-center">
                    <div
                      className="flex items-center justify-center rounded-xl border-2 border-dashed p-4"
                      style={{
                        backgroundColor: bgColor,
                        minHeight: qrSize + 32,
                        minWidth: qrSize + 32,
                      }}
                    >
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt="Generated QR Code"
                          width={qrSize}
                          height={qrSize}
                        />
                      ) : (
                        <div className="text-center text-muted-foreground p-8">
                          <QrCode className="h-16 w-16 mx-auto mb-3 opacity-20" />
                          <p className="text-sm">
                            Enter content to generate QR code
                          </p>
                        </div>
                      )}
                    </div>

                    {qrDataUrl && (
                      <div className="flex gap-2 mt-6 w-full">
                        <Button
                          onClick={downloadQR}
                          className="flex-1"
                          variant="default"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download PNG
                        </Button>
                        <Button onClick={copyQR} variant="outline">
                          {copied ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                        <Button onClick={generateQR} variant="outline">
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Hidden canvas for rendering */}
              <canvas ref={canvasRef} className="hidden" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
