"use client";

import { useState } from "react";
import { Contact, Download, Copy, Check } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function vCardQRGenerator() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [address, setAddress] = useState("");
  const [copied, setCopied] = useState(false);

  const generateVCard = () => {
    let vcard = "BEGIN:VCARD\nVERSION:3.0\n";
    if (name) vcard += `FN:${name}\n`;
    if (phone) vcard += `TEL:${phone}\n`;
    if (email) vcard += `EMAIL:${email}\n`;
    if (company) vcard += `ORG:${company}\n`;
    if (website) vcard += `URL:${website}\n`;
    if (address) vcard += `ADR:;;${address};;;\n`;
    vcard += "END:VCARD";
    return vcard;
  };

  const generateQRCode = () => {
    const vcard = generateVCard();
    // Note: QR code generation requires a library like 'qrcode' or 'qrcode.react'
    // This is a placeholder that shows the vCard data
    return `QR Code would be generated here for:\n${vcard}`;
  };

  const copyVCard = async () => {
    const vcard = generateVCard();
    try {
      await navigator.clipboard.writeText(vcard);
      setCopied(true);
      toast.success("vCard copied");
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
              <Contact className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                vCard QR Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Create QR codes with contact information
            </p>
          </div>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Full Name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Phone</Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 234 567 8900"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Company</Label>
                <Input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company Name"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Website</Label>
                <Input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://example.com"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Address</Label>
                <Textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Main St, City, State, ZIP"
                  className="mt-1"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* QR Code Preview */}
          {(name || phone || email) && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>QR Code</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyVCard}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-2" />
                    ) : (
                      <Copy className="h-4 w-4 mr-2" />
                    )}
                    Copy vCard
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center">
                  <div className="w-64 h-64 border-2 border-dashed rounded-lg flex items-center justify-center bg-muted">
                    <div className="text-center p-4">
                      <Contact className="h-16 w-16 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        QR Code Preview
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Install qrcode library
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About vCard QR Codes</AlertTitle>
            <AlertDescription>
              QR code generation requires a library like 'qrcode' or
              'qrcode.react'. Install it with: npm install qrcode or npm install
              qrcode.react. This tool demonstrates the vCard format. For
              production use, integrate a QR code library to generate the actual
              QR code image.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
