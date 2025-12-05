"use client";

import { useState, useMemo } from "react";
import { Key, Copy, Check, Trash2, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface DecodedJWT {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  isExpired?: boolean;
  expiresAt?: Date;
  issuedAt?: Date;
}

function decodeJWT(token: string): DecodedJWT | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const header = JSON.parse(
      atob(parts[0].replace(/-/g, "+").replace(/_/g, "/"))
    );
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    let isExpired: boolean | undefined;
    let expiresAt: Date | undefined;
    let issuedAt: Date | undefined;

    if (typeof payload.exp === "number") {
      expiresAt = new Date(payload.exp * 1000);
      isExpired = expiresAt < new Date();
    }

    if (typeof payload.iat === "number") {
      issuedAt = new Date(payload.iat * 1000);
    }

    return {
      header,
      payload,
      signature: parts[2],
      isExpired,
      expiresAt,
      issuedAt,
    };
  } catch {
    return null;
  }
}

export function JWTDecoder() {
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const decoded = useMemo(() => {
    if (!token.trim()) return null;
    return decodeJWT(token.trim());
  }, [token]);

  const copySection = async (section: string, data: unknown) => {
    const text =
      typeof data === "string" ? data : JSON.stringify(data, null, 2);
    await navigator.clipboard.writeText(text);
    setCopied(section);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const clear = () => {
    setToken("");
  };

  const loadSample = () => {
    // Sample JWT (not a real token, just for demo)
    setToken(
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjIsImVtYWlsIjoiam9obkBleGFtcGxlLmNvbSIsInJvbGUiOiJhZG1pbiJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
    );
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Label>JWT Token</Label>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={loadSample}>
                    Sample
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </div>
              <Textarea
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your JWT token here..."
                className="min-h-[120px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          {/* Error State */}
          {token && !decoded && (
            <Card className="border-destructive">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                  <span>Invalid JWT token format</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Decoded Token */}
          {decoded && (
            <>
              {/* Status */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-wrap gap-4">
                    <Badge
                      variant={decoded.isExpired ? "destructive" : "default"}
                    >
                      {decoded.isExpired ? "Expired" : "Valid"}
                    </Badge>
                    {decoded.expiresAt && (
                      <span className="text-sm text-muted-foreground">
                        Expires: {decoded.expiresAt.toLocaleString()}
                      </span>
                    )}
                    {decoded.issuedAt && (
                      <span className="text-sm text-muted-foreground">
                        Issued: {decoded.issuedAt.toLocaleString()}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Header */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      Header
                      <Badge variant="secondary">ALGORITHM & TOKEN TYPE</Badge>
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copySection("header", decoded.header)}
                    >
                      {copied === "header" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-sm font-mono">
                    {JSON.stringify(decoded.header, null, 2)}
                  </pre>
                </CardContent>
              </Card>

              {/* Payload */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      Payload
                      <Badge variant="secondary">DATA</Badge>
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copySection("payload", decoded.payload)}
                    >
                      {copied === "payload" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-sm font-mono">
                    {JSON.stringify(decoded.payload, null, 2)}
                  </pre>

                  {/* Common Claims */}
                  {Object.keys(decoded.payload).length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <h4 className="font-medium mb-2">Claim Details</h4>
                      <div className="space-y-2 text-sm">
                        {Object.entries(decoded.payload).map(([key, value]) => (
                          <div key={key} className="flex gap-2">
                            <span className="font-mono text-muted-foreground w-24 shrink-0">
                              {key}:
                            </span>
                            <span className="break-all">
                              {key === "exp" || key === "iat" || key === "nbf"
                                ? `${value} (${new Date(
                                    (value as number) * 1000
                                  ).toLocaleString()})`
                                : JSON.stringify(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Signature */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      Signature
                      <Badge variant="secondary">VERIFY SIGNATURE</Badge>
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copySection("signature", decoded.signature)
                      }
                    >
                      {copied === "signature" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-muted rounded-lg overflow-x-auto">
                    <code className="text-sm font-mono break-all">
                      {decoded.signature}
                    </code>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Note: This tool only decodes the token. To verify the
                    signature, you need the secret key or public key used to
                    sign the token.
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
