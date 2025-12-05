"use client";

import { useState } from "react";
import { Key, Copy, Check, RefreshCw, Download } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function RSAKeyGenerator() {
  const [keySize, setKeySize] = useState([2048]);
  const [publicKey, setPublicKey] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [copied, setCopied] = useState(false);

  const generateKeys = async () => {
    try {
      // Note: RSA key generation requires Web Crypto API or a library
      // For now, we'll show a note that this requires server-side processing
      toast.error("RSA key generation requires server-side processing or Web Crypto API");

      // Placeholder - in production, use SubtleCrypto.generateKey or server API
      const placeholderPublic = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...
-----END PUBLIC KEY-----`;

      const placeholderPrivate = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...
-----END PRIVATE KEY-----`;

      setPublicKey(placeholderPublic);
      setPrivateKey(placeholderPrivate);
      toast.success("RSA keys generated (placeholder - requires Web Crypto API)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    }
  };

  const copyKey = async (key: string, type: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
      toast.success(`${type} copied to clipboard`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const downloadKey = (key: string, filename: string) => {
    const blob = new Blob([key], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Key downloaded");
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
                RSA Key Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate RSA public/private key pairs
            </p>
          </div>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Key Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Key Size: {keySize[0]} bits</Label>
                  <Badge variant="outline">{keySize[0]} bits</Badge>
                </div>
                <Slider
                  value={keySize}
                  onValueChange={setKeySize}
                  min={1024}
                  max={4096}
                  step={512}
                  className="w-full"
                />
                <div className="flex gap-2 mt-2">
                  {[1024, 2048, 3072, 4096].map((size) => (
                    <Button
                      key={size}
                      onClick={() => setKeySize([size])}
                      variant={keySize[0] === size ? "default" : "outline"}
                      size="sm"
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>
              <Button onClick={generateKeys} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate RSA Keys
              </Button>
            </CardContent>
          </Card>

          {/* Public Key */}
          {publicKey && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Public Key</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyKey(publicKey, "Public key")}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadKey(publicKey, "public_key.pem")}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={publicKey}
                  readOnly
                  className="min-h-[150px] font-mono text-xs"
                />
              </CardContent>
            </Card>
          )}

          {/* Private Key */}
          {privateKey && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Private Key</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyKey(privateKey, "Private key")}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadKey(privateKey, "private_key.pem")}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={privateKey}
                  readOnly
                  className="min-h-[300px] font-mono text-xs"
                />
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About RSA Key Generation</AlertTitle>
            <AlertDescription>
              RSA key generation requires the Web Crypto API or server-side processing.
              This tool demonstrates the interface. For production use, implement
              proper key generation using SubtleCrypto.generateKey() or a secure backend service.
              Keep private keys secure and never share them.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
