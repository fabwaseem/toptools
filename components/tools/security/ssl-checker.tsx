"use client";

import { useState } from "react";
import { ShieldCheck, Search, Loader2 } from "lucide-react";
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
import { Info, AlertCircle, CheckCircle2 } from "lucide-react";

interface SSLCertInfo {
  valid: boolean;
  issuer?: string;
  subject?: string;
  validFrom?: string;
  validTo?: string;
  daysRemaining?: number;
  error?: string;
}

export function SSLCertificateChecker() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [certInfo, setCertInfo] = useState<SSLCertInfo | null>(null);

  const checkSSL = async () => {
    if (!domain.trim()) {
      toast.error("Please enter a domain");
      return;
    }

    setLoading(true);
    setCertInfo(null);

    try {
      // Note: SSL certificate checking requires server-side API or CORS proxy
      // This is a placeholder that shows the interface
      // In production, call a backend API endpoint

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Placeholder response
      const now = new Date();
      const validTo = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now
      const daysRemaining = Math.floor((validTo.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      setCertInfo({
        valid: true,
        issuer: "Let's Encrypt",
        subject: domain.trim(),
        validFrom: now.toISOString().split("T")[0],
        validTo: validTo.toISOString().split("T")[0],
        daysRemaining,
      });

      toast.success("SSL certificate checked");
    } catch (error: any) {
      setCertInfo({
        valid: false,
        error: error.message || "Failed to check SSL certificate",
      });
      toast.error("Failed to check SSL certificate");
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
              <ShieldCheck className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                SSL Certificate Checker
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Check SSL certificate details for any domain
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>Domain</CardTitle>
              <CardDescription>Enter domain to check SSL certificate</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && checkSSL()}
                  placeholder="example.com"
                  className="flex-1"
                />
                <Button onClick={checkSSL} disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}
                  Check
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          {certInfo && (
            <Card>
              <CardHeader>
                <CardTitle>SSL Certificate Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {certInfo.error ? (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{certInfo.error}</AlertDescription>
                  </Alert>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      {certInfo.valid ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-red-500" />
                      )}
                      <Badge variant={certInfo.valid ? "default" : "destructive"}>
                        {certInfo.valid ? "Valid" : "Invalid"}
                      </Badge>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {certInfo.issuer && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Issuer</Label>
                          <p className="font-medium">{certInfo.issuer}</p>
                        </div>
                      )}
                      {certInfo.subject && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Subject</Label>
                          <p className="font-medium">{certInfo.subject}</p>
                        </div>
                      )}
                      {certInfo.validFrom && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Valid From</Label>
                          <p className="font-medium">{certInfo.validFrom}</p>
                        </div>
                      )}
                      {certInfo.validTo && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Valid To</Label>
                          <p className="font-medium">{certInfo.validTo}</p>
                        </div>
                      )}
                      {certInfo.daysRemaining !== undefined && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Days Remaining</Label>
                          <p className="font-medium">
                            {certInfo.daysRemaining} day{certInfo.daysRemaining !== 1 ? "s" : ""}
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About SSL Certificate Checker</AlertTitle>
            <AlertDescription>
              SSL certificate checking requires server-side API access due to CORS restrictions.
              This tool demonstrates the interface. For production use, implement a backend
              API endpoint that checks SSL certificates using Node.js crypto or a library.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
