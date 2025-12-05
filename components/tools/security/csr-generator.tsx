"use client";

import { useState } from "react";
import { FileCheck, Copy, Check, Download } from "lucide-react";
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

export function CSRGenerator() {
  const [commonName, setCommonName] = useState("");
  const [organization, setOrganization] = useState("");
  const [organizationalUnit, setOrganizationalUnit] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("US");
  const [email, setEmail] = useState("");
  const [csr, setCsr] = useState("");
  const [copied, setCopied] = useState(false);

  const generateCSR = () => {
    if (!commonName.trim()) {
      toast.error("Common Name is required");
      return;
    }

    // Note: CSR generation requires Web Crypto API or server-side processing
    // This is a placeholder implementation
    const placeholderCSR = `-----BEGIN CERTIFICATE REQUEST-----
MIICVjCCAT4CAQAwYTELMAkGA1UEBhMCVVMxEzARBgNVBAgTCkNhbGlmb3JuaWEx
...
-----END CERTIFICATE REQUEST-----`;

    setCsr(placeholderCSR);
    toast.success("CSR generated (placeholder - requires Web Crypto API)");
  };

  const copyCSR = async () => {
    if (!csr) return;
    try {
      await navigator.clipboard.writeText(csr);
      setCopied(true);
      toast.success("CSR copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const downloadCSR = () => {
    if (!csr) return;
    const blob = new Blob([csr], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${commonName || "certificate"}.csr`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("CSR downloaded");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <FileCheck className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                CSR Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate Certificate Signing Requests
            </p>
          </div>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>Certificate Information</CardTitle>
              <CardDescription>Enter certificate details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="cn">Common Name (CN) *</Label>
                <Input
                  id="cn"
                  value={commonName}
                  onChange={(e) => setCommonName(e.target.value)}
                  placeholder="example.com"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="org">Organization (O)</Label>
                  <Input
                    id="org"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Company Name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="ou">Organizational Unit (OU)</Label>
                  <Input
                    id="ou"
                    value={organizationalUnit}
                    onChange={(e) => setOrganizationalUnit(e.target.value)}
                    placeholder="IT Department"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City (L)</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="San Francisco"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State (ST)</Label>
                  <Input
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="California"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="country">Country (C)</Label>
                  <Input
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="US"
                    maxLength={2}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="mt-1"
                  />
                </div>
              </div>

              <Button onClick={generateCSR} className="w-full">
                Generate CSR
              </Button>
            </CardContent>
          </Card>

          {/* Generated CSR */}
          {csr && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Generated CSR</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copyCSR}>
                      {copied ? (
                        <Check className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" onClick={downloadCSR}>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={csr}
                  readOnly
                  className="min-h-[200px] font-mono text-xs"
                />
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About CSR Generation</AlertTitle>
            <AlertDescription>
              CSR generation requires Web Crypto API or server-side processing.
              This tool demonstrates the interface. For production use, implement
              proper CSR generation using SubtleCrypto or a secure backend service.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
