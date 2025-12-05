"use client";

import { useState, useMemo } from "react";
import {
  Lock,
  Unlock,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Key,
  Shield,
  Info,
} from "lucide-react";
import toast from "react-hot-toast";
import CryptoJS from "crypto-js";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

type AESMode = "CBC" | "CFB" | "CTR" | "OFB" | "ECB";

export function AESEncryption() {
  const [activeTab, setActiveTab] = useState<"encrypt" | "decrypt">("encrypt");

  // Encryption state
  const [plainText, setPlainText] = useState("");
  const [encryptionKey, setEncryptionKey] = useState("");
  const [showEncryptionKey, setShowEncryptionKey] = useState(false);
  const [encryptedResult, setEncryptedResult] = useState("");
  const [aesMode, setAesMode] = useState<AESMode>("CBC");

  // Decryption state
  const [cipherText, setCipherText] = useState("");
  const [decryptionKey, setDecryptionKey] = useState("");
  const [showDecryptionKey, setShowDecryptionKey] = useState(false);
  const [decryptedResult, setDecryptedResult] = useState("");

  const encrypt = () => {
    if (!plainText.trim()) {
      toast.error("Please enter text to encrypt");
      return;
    }
    if (!encryptionKey.trim()) {
      toast.error("Please enter an encryption key");
      return;
    }

    try {
      let result: string;

      // Configure AES mode
      const options = {
        mode: CryptoJS.mode[aesMode],
        padding: CryptoJS.pad.Pkcs7,
      };

      result = CryptoJS.AES.encrypt(
        plainText,
        encryptionKey,
        options
      ).toString();
      setEncryptedResult(result);
      toast.success("Text encrypted successfully");
    } catch (error) {
      console.error("Encryption error:", error);
      toast.error("Encryption failed. Please check your input.");
    }
  };

  const decrypt = () => {
    if (!cipherText.trim()) {
      toast.error("Please enter text to decrypt");
      return;
    }
    if (!decryptionKey.trim()) {
      toast.error("Please enter a decryption key");
      return;
    }

    try {
      // Configure AES mode
      const options = {
        mode: CryptoJS.mode[aesMode],
        padding: CryptoJS.pad.Pkcs7,
      };

      const bytes = CryptoJS.AES.decrypt(cipherText, decryptionKey, options);
      const result = bytes.toString(CryptoJS.enc.Utf8);

      if (!result) {
        toast.error("Decryption failed. Wrong key or corrupted data.");
        setDecryptedResult("");
        return;
      }

      setDecryptedResult(result);
      toast.success("Text decrypted successfully");
    } catch (error) {
      console.error("Decryption error:", error);
      toast.error("Decryption failed. Invalid format or wrong key.");
      setDecryptedResult("");
    }
  };

  const copyToClipboard = async (
    text: string,
    type: "encrypted" | "decrypted"
  ) => {
    if (!text.trim()) {
      toast.error(`No ${type} text to copy`);
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      toast.success(`Copied ${type} text to clipboard`);
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const clearAll = () => {
    setPlainText("");
    setEncryptionKey("");
    setEncryptedResult("");
    setCipherText("");
    setDecryptionKey("");
    setDecryptedResult("");
    toast.success("All fields cleared");
  };

  const generateRandomKey = () => {
    const randomKey = CryptoJS.lib.WordArray.random(32).toString();
    if (activeTab === "encrypt") {
      setEncryptionKey(randomKey);
      toast.success("Random key generated");
    } else {
      setDecryptionKey(randomKey);
      toast.success("Random key generated");
    }
  };

  const keyStrength = useMemo(() => {
    const key = activeTab === "encrypt" ? encryptionKey : decryptionKey;
    if (!key) return null;

    const length = key.length;
    if (length < 8) return { level: "weak", color: "destructive" };
    if (length < 16) return { level: "moderate", color: "default" };
    if (length < 32) return { level: "strong", color: "secondary" };
    return { level: "very strong", color: "default" };
  }, [encryptionKey, decryptionKey, activeTab]);

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">
              AES Encryption
            </h1>
          </div>
          <p className="text-muted-foreground">
            Encrypt and decrypt text using Advanced Encryption Standard (AES)
          </p>
        </div>

        {/* Security Notice */}
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Security Note:</strong> All encryption/decryption happens
            locally in your browser. Your data never leaves your device. Keep
            your encryption keys secure and never share them.
          </AlertDescription>
        </Alert>

        {/* Mode Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AES Mode</CardTitle>
            <CardDescription>
              Select the encryption mode (CBC is recommended for most use cases)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {(["CBC", "CFB", "CTR", "OFB", "ECB"] as AESMode[]).map(
                (mode) => (
                  <Button
                    key={mode}
                    variant={aesMode === mode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setAesMode(mode)}
                    className="text-xs"
                  >
                    {mode}
                  </Button>
                )
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              <strong>CBC:</strong> Cipher Block Chaining (most secure) •
              <strong> ECB:</strong> Electronic Codebook (less secure, faster)
            </p>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "encrypt" | "decrypt")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="encrypt" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Encrypt
            </TabsTrigger>
            <TabsTrigger value="decrypt" className="flex items-center gap-2">
              <Unlock className="h-4 w-4" />
              Decrypt
            </TabsTrigger>
          </TabsList>

          {/* Encrypt Tab */}
          <TabsContent value="encrypt" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Encrypt Text</CardTitle>
                <CardDescription>
                  Enter your text and encryption key to generate encrypted
                  output
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Plain Text Input */}
                <div className="space-y-2">
                  <Label htmlFor="plain-text">Plain Text</Label>
                  <Textarea
                    id="plain-text"
                    placeholder="Enter text to encrypt..."
                    value={plainText}
                    onChange={(e) => setPlainText(e.target.value)}
                    rows={6}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    {plainText.length} characters
                  </p>
                </div>

                {/* Encryption Key */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="encryption-key">Encryption Key</Label>
                    <div className="flex items-center gap-2">
                      {keyStrength && (
                        <Badge variant={keyStrength.color as any}>
                          {keyStrength.level}
                        </Badge>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={generateRandomKey}
                        className="h-7 text-xs"
                      >
                        <Key className="h-3 w-3 mr-1" />
                        Generate
                      </Button>
                    </div>
                  </div>
                  <div className="relative">
                    <Input
                      id="encryption-key"
                      type={showEncryptionKey ? "text" : "password"}
                      placeholder="Enter encryption key..."
                      value={encryptionKey}
                      onChange={(e) => setEncryptionKey(e.target.value)}
                      className="font-mono pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowEncryptionKey(!showEncryptionKey)}
                    >
                      {showEncryptionKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Use a strong key (at least 16 characters recommended)
                  </p>
                </div>

                {/* Encrypt Button */}
                <Button onClick={encrypt} className="w-full" size="lg">
                  <Lock className="h-4 w-4 mr-2" />
                  Encrypt
                </Button>

                {/* Encrypted Result */}
                {encryptedResult && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Encrypted Text</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          copyToClipboard(encryptedResult, "encrypted")
                        }
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                    <Textarea
                      readOnly
                      value={encryptedResult}
                      rows={6}
                      className="font-mono text-sm bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      {encryptedResult.length} characters
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Decrypt Tab */}
          <TabsContent value="decrypt" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Decrypt Text</CardTitle>
                <CardDescription>
                  Enter encrypted text and decryption key to reveal the original
                  message
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Cipher Text Input */}
                <div className="space-y-2">
                  <Label htmlFor="cipher-text">Encrypted Text</Label>
                  <Textarea
                    id="cipher-text"
                    placeholder="Paste encrypted text here..."
                    value={cipherText}
                    onChange={(e) => setCipherText(e.target.value)}
                    rows={6}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    {cipherText.length} characters
                  </p>
                </div>

                {/* Decryption Key */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="decryption-key">Decryption Key</Label>
                    <div className="flex items-center gap-2">
                      {keyStrength && (
                        <Badge variant={keyStrength.color as any}>
                          {keyStrength.level}
                        </Badge>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={generateRandomKey}
                        className="h-7 text-xs"
                      >
                        <Key className="h-3 w-3 mr-1" />
                        Generate
                      </Button>
                    </div>
                  </div>
                  <div className="relative">
                    <Input
                      id="decryption-key"
                      type={showDecryptionKey ? "text" : "password"}
                      placeholder="Enter decryption key..."
                      value={decryptionKey}
                      onChange={(e) => setDecryptionKey(e.target.value)}
                      className="font-mono pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowDecryptionKey(!showDecryptionKey)}
                    >
                      {showDecryptionKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Must match the key used for encryption
                  </p>
                </div>

                {/* Decrypt Button */}
                <Button onClick={decrypt} className="w-full" size="lg">
                  <Unlock className="h-4 w-4 mr-2" />
                  Decrypt
                </Button>

                {/* Decrypted Result */}
                {decryptedResult && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Decrypted Text</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          copyToClipboard(decryptedResult, "decrypted")
                        }
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                    <Textarea
                      readOnly
                      value={decryptedResult}
                      rows={6}
                      className="font-mono text-sm bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      {decryptedResult.length} characters
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Clear Button */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={clearAll}
            className="w-full sm:w-auto"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        </div>

        {/* Info Card */}
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="h-5 w-5" />
              About AES Encryption
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong>Advanced Encryption Standard (AES)</strong> is a symmetric
              encryption algorithm widely used for securing sensitive data. It's
              the standard encryption method used by governments and
              organizations worldwide.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>AES supports key sizes of 128, 192, and 256 bits</li>
              <li>All encryption/decryption happens locally in your browser</li>
              <li>Use strong, unique keys for each encryption</li>
              <li>
                Never share your encryption keys with unauthorized parties
              </li>
              <li>CBC mode is recommended for most use cases</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
