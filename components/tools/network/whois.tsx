"use client";

import { useState } from "react";
import { FileSearch, Search, Loader2, Copy, Check } from "lucide-react";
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

export function WHOISLookup() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [whoisData, setWhoisData] = useState("");
  const [copied, setCopied] = useState(false);

  const lookup = async () => {
    if (!domain.trim()) {
      toast.error("Please enter a domain");
      return;
    }

    setLoading(true);
    setWhoisData("");

    try {
      // Note: WHOIS lookup requires server-side API
      // This is a placeholder implementation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Placeholder WHOIS data
      const placeholderData = `Domain Name: ${domain.trim()}
Registrar: Example Registrar, Inc.
Registrar IANA ID: 1234
Registrar URL: https://example-registrar.com
Registrar Abuse Contact Email: abuse@example-registrar.com
Registrar Abuse Contact Phone: +1.1234567890
Registry Domain ID: 1234567890_DOMAIN_COM-VRSN
Registrar WHOIS Server: whois.example-registrar.com
Registry Expiry Date: 2025-12-31T23:59:59Z
Registrar Registration Expiration Date: 2025-12-31T23:59:59Z
Name Server: NS1.EXAMPLE.COM
Name Server: NS2.EXAMPLE.COM
DNSSEC: signedDelegation
Status: clientTransferProhibited
Status: clientUpdateProhibited
Status: clientDeleteProhibited
Updated Date: 2024-01-01T00:00:00Z
Creation Date: 2020-01-01T00:00:00Z`;

      setWhoisData(placeholderData);
      toast.success("WHOIS lookup completed (placeholder - requires server API)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyData = async () => {
    if (!whoisData) return;
    try {
      await navigator.clipboard.writeText(whoisData);
      setCopied(true);
      toast.success("WHOIS data copied");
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
              <FileSearch className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                WHOIS Lookup
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Get domain registration information
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Domain</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && lookup()}
                  placeholder="example.com"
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
          {whoisData && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>WHOIS Information</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyData}>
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
                <Textarea
                  value={whoisData}
                  readOnly
                  className="min-h-[400px] font-mono text-xs"
                />
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About WHOIS Lookup</AlertTitle>
            <AlertDescription>
              WHOIS lookup requires server-side API access. This tool demonstrates the interface.
              For production use, implement a backend API endpoint that performs WHOIS queries
              using a library like node-whois or a WHOIS API service.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
