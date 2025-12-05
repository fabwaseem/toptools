"use client";

import { useState } from "react";
import { Shield, Copy, Check, RefreshCw, Lock } from "lucide-react";
import toast from "react-hot-toast";
import bcrypt from "bcryptjs";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function BcryptGenerator() {
  const [password, setPassword] = useState("");
  const [rounds, setRounds] = useState(10);
  const [hash, setHash] = useState("");
  const [isHashing, setIsHashing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Verify tab
  const [verifyPassword, setVerifyPassword] = useState("");
  const [verifyHash, setVerifyHash] = useState("");
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const generateHash = async () => {
    if (!password) {
      toast.error("Enter a password");
      return;
    }

    setIsHashing(true);
    try {
      const salt = await bcrypt.genSalt(rounds);
      const hashed = await bcrypt.hash(password, salt);
      setHash(hashed);
      toast.success("Hash generated");
    } catch (error) {
      toast.error("Failed to generate hash");
    } finally {
      setIsHashing(false);
    }
  };

  const verifyPassword_ = async () => {
    if (!verifyPassword || !verifyHash) {
      toast.error("Enter both password and hash");
      return;
    }

    setIsVerifying(true);
    setVerifyResult(null);
    try {
      const isValid = await bcrypt.compare(verifyPassword, verifyHash);
      setVerifyResult(isValid);
      toast.success(isValid ? "Password matches!" : "Password does not match");
    } catch (error) {
      toast.error("Invalid hash format");
      setVerifyResult(false);
    } finally {
      setIsVerifying(false);
    }
  };

  const copyHash = async () => {
    if (!hash) return;
    await navigator.clipboard.writeText(hash);
    setCopied(true);
    toast.success("Hash copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          <Tabs defaultValue="generate">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="generate">Generate Hash</TabsTrigger>
              <TabsTrigger value="verify">Verify Password</TabsTrigger>
            </TabsList>

            <TabsContent value="generate" className="space-y-4 mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Generate Bcrypt Hash
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password to hash"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>Salt Rounds: {rounds}</Label>
                    <p className="text-xs text-muted-foreground mb-2">
                      Higher = more secure but slower (10-12 recommended)
                    </p>
                    <Slider
                      value={[rounds]}
                      onValueChange={([v]) => setRounds(v)}
                      min={4}
                      max={16}
                      step={1}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>4 (Fast)</span>
                      <span>16 (Slow)</span>
                    </div>
                  </div>

                  <Button
                    onClick={generateHash}
                    className="w-full"
                    disabled={isHashing}
                  >
                    {isHashing ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      "Generate Hash"
                    )}
                  </Button>

                  {hash && (
                    <div>
                      <Label>Generated Hash</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          value={hash}
                          readOnly
                          className="font-mono text-xs"
                        />
                        <Button variant="outline" onClick={copyHash}>
                          {copied ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="verify" className="space-y-4 mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Verify Password
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="verifyPassword">Password</Label>
                    <Input
                      id="verifyPassword"
                      type="text"
                      value={verifyPassword}
                      onChange={(e) => setVerifyPassword(e.target.value)}
                      placeholder="Enter password to verify"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="verifyHash">Bcrypt Hash</Label>
                    <Input
                      id="verifyHash"
                      type="text"
                      value={verifyHash}
                      onChange={(e) => setVerifyHash(e.target.value)}
                      placeholder="Enter bcrypt hash"
                      className="mt-1 font-mono text-xs"
                    />
                  </div>

                  <Button
                    onClick={verifyPassword_}
                    className="w-full"
                    disabled={isVerifying}
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify Password"
                    )}
                  </Button>

                  {verifyResult !== null && (
                    <div
                      className={`p-4 rounded-lg text-center font-medium ${
                        verifyResult
                          ? "bg-green-500/10 text-green-600 dark:text-green-400"
                          : "bg-red-500/10 text-red-600 dark:text-red-400"
                      }`}
                    >
                      {verifyResult
                        ? "✓ Password matches the hash!"
                        : "✗ Password does not match the hash"}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">About Bcrypt</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Industry-standard password hashing algorithm</li>
                <li>Automatically handles salt generation</li>
                <li>Resistant to rainbow table attacks</li>
                <li>Configurable work factor (salt rounds)</li>
                <li>All processing is done locally in your browser</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
