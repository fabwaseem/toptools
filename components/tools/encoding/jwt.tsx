"use client";

import { useState, useMemo } from "react";
import { Key, Copy, Check, Trash2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface JWTPayload {
  header: Record<string, any>;
  payload: Record<string, any>;
  signature: string;
  isValid: boolean;
  error?: string;
}

export function JWTDecoder() {
  const [token, setToken] = useState("");
  const [decoded, setDecoded] = useState<JWTPayload | null>(null);
  const [copied, setCopied] = useState(false);

  const decodeJWT = (jwt: string): JWTPayload | null => {
    try {
      const parts = jwt.split(".");
      if (parts.length !== 3) {
        return {
          header: {},
          payload: {},
          signature: "",
          isValid: false,
          error: "Invalid JWT format. Expected 3 parts separated by dots.",
        };
      }

      const [headerB64, payloadB64, signature] = parts;

      // Decode header
      const header = JSON.parse(
        decodeURIComponent(
          atob(headerB64)
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join("")
        )
      );

      // Decode payload
      const payload = JSON.parse(
        decodeURIComponent(
          atob(payloadB64)
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join("")
        )
      );

      return {
        header,
        payload,
        signature,
        isValid: true,
      };
    } catch (error: any) {
      return {
        header: {},
        payload: {},
        signature: "",
        isValid: false,
        error: error.message || "Failed to decode JWT",
      };
    }
  };

  const handleDecode = () => {
    if (!token.trim()) {
      toast.error("Please enter a JWT token");
      return;
    }

    const result = decodeJWT(token.trim());
    setDecoded(result);
    if (result?.isValid) {
      toast.success("JWT decoded successfully");
    } else {
      toast.error(result?.error || "Failed to decode JWT");
    }
  };

  const copyJSON = async (obj: Record<string, any>) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setToken("");
    setDecoded(null);
    toast.success("Cleared");
  };

  const formatDate = (timestamp: number): string => {
    if (!timestamp) return "N/A";
    return new Date(timestamp * 1000).toLocaleString();
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Key className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                JWT Decoder
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Decode and verify JSON Web Tokens
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>JWT Token</CardTitle>
                <Button variant="ghost" size="icon" onClick={clear}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <CardDescription>
                Paste your JWT token to decode
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
                className="min-h-[150px] font-mono text-sm"
              />
              <Button onClick={handleDecode} className="w-full">
                Decode JWT
              </Button>
            </CardContent>
          </Card>

          {/* Decoded Result */}
          {decoded && (
            <>
              {!decoded.isValid && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{decoded.error}</AlertDescription>
                </Alert>
              )}

              {decoded.isValid && (
                <div className="space-y-4">
                  {/* Header */}
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>Header</CardTitle>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyJSON(decoded.header)}
                        >
                          {copied ? (
                            <Check className="h-4 w-4 mr-1" />
                          ) : (
                            <Copy className="h-4 w-4 mr-1" />
                          )}
                          Copy
                        </Button>
                      </div>
                      <CardDescription>JWT header information</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                        {JSON.stringify(decoded.header, null, 2)}
                      </pre>
                    </CardContent>
                  </Card>

                  {/* Payload */}
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>Payload</CardTitle>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyJSON(decoded.payload)}
                        >
                          {copied ? (
                            <Check className="h-4 w-4 mr-1" />
                          ) : (
                            <Copy className="h-4 w-4 mr-1" />
                          )}
                          Copy
                        </Button>
                      </div>
                      <CardDescription>JWT payload (claims)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                        {JSON.stringify(decoded.payload, null, 2)}
                      </pre>

                      {/* Common Claims */}
                      <div className="grid gap-2 sm:grid-cols-2">
                        {decoded.payload.iat && (
                          <div className="p-2 rounded bg-muted/50">
                            <Label className="text-xs text-muted-foreground">
                              Issued At
                            </Label>
                            <p className="text-sm font-mono">
                              {formatDate(decoded.payload.iat)}
                            </p>
                          </div>
                        )}
                        {decoded.payload.exp && (
                          <div className="p-2 rounded bg-muted/50">
                            <Label className="text-xs text-muted-foreground">
                              Expires At
                            </Label>
                            <p className="text-sm font-mono">
                              {formatDate(decoded.payload.exp)}
                            </p>
                            {decoded.payload.exp * 1000 < Date.now() && (
                              <Badge variant="destructive" className="mt-1">
                                Expired
                              </Badge>
                            )}
                          </div>
                        )}
                        {decoded.payload.nbf && (
                          <div className="p-2 rounded bg-muted/50">
                            <Label className="text-xs text-muted-foreground">
                              Not Before
                            </Label>
                            <p className="text-sm font-mono">
                              {formatDate(decoded.payload.nbf)}
                            </p>
                          </div>
                        )}
                        {decoded.payload.sub && (
                          <div className="p-2 rounded bg-muted/50">
                            <Label className="text-xs text-muted-foreground">
                              Subject
                            </Label>
                            <p className="text-sm font-mono">
                              {decoded.payload.sub}
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Signature */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Signature</CardTitle>
                      <CardDescription>JWT signature (not verified)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="p-4 rounded-lg bg-muted font-mono text-sm break-all">
                        {decoded.signature}
                      </div>
                      <Alert className="mt-4">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Note</AlertTitle>
                        <AlertDescription>
                          This tool only decodes the JWT. Signature verification
                          requires the secret key and is not performed here.
                        </AlertDescription>
                      </Alert>
                    </CardContent>
                  </Card>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
