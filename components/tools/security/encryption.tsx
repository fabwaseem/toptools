"use client";

import { useState } from "react";
import { Lock, Unlock, Copy, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import CryptoJS from "crypto-js";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Algorithm = "AES" | "TripleDES" | "Rabbit" | "RC4";

export function Encryption() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("AES");
  const [encryptText, setEncryptText] = useState("");
  const [encryptKey, setEncryptKey] = useState("");
  const [encryptedResult, setEncryptedResult] = useState("");

  const [decryptText, setDecryptText] = useState("");
  const [decryptKey, setDecryptKey] = useState("");
  const [decryptedResult, setDecryptedResult] = useState("");

  const encrypt = () => {
    if (!encryptText.trim()) {
      toast.error("Enter text to encrypt");
      return;
    }
    if (!encryptKey.trim()) {
      toast.error("Enter encryption key");
      return;
    }

    try {
      let result: string;
      switch (algorithm) {
        case "AES":
          result = CryptoJS.AES.encrypt(encryptText, encryptKey).toString();
          break;
        case "TripleDES":
          result = CryptoJS.TripleDES.encrypt(
            encryptText,
            encryptKey
          ).toString();
          break;
        case "Rabbit":
          result = CryptoJS.Rabbit.encrypt(encryptText, encryptKey).toString();
          break;
        case "RC4":
          result = CryptoJS.RC4.encrypt(encryptText, encryptKey).toString();
          break;
      }
      setEncryptedResult(result);
      toast.success("Text encrypted");
    } catch (error) {
      toast.error("Encryption failed");
    }
  };

  const decrypt = () => {
    if (!decryptText.trim()) {
      toast.error("Enter text to decrypt");
      return;
    }
    if (!decryptKey.trim()) {
      toast.error("Enter decryption key");
      return;
    }

    try {
      let bytes: CryptoJS.lib.WordArray;
      switch (algorithm) {
        case "AES":
          bytes = CryptoJS.AES.decrypt(decryptText, decryptKey);
          break;
        case "TripleDES":
          bytes = CryptoJS.TripleDES.decrypt(decryptText, decryptKey);
          break;
        case "Rabbit":
          bytes = CryptoJS.Rabbit.decrypt(decryptText, decryptKey);
          break;
        case "RC4":
          bytes = CryptoJS.RC4.decrypt(decryptText, decryptKey);
          break;
      }
      const result = bytes.toString(CryptoJS.enc.Utf8);
      if (!result) {
        toast.error("Decryption failed - wrong key or corrupted data");
        return;
      }
      setDecryptedResult(result);
      toast.success("Text decrypted");
    } catch (error) {
      toast.error("Decryption failed - invalid format or wrong key");
    }
  };

  const copyResult = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const clear = () => {
    setEncryptText("");
    setEncryptKey("");
    setEncryptedResult("");
    setDecryptText("");
    setDecryptKey("");
    setDecryptedResult("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Algorithm Selection */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Label>Algorithm:</Label>
                  <Select
                    value={algorithm}
                    onValueChange={(v) => setAlgorithm(v as Algorithm)}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AES">AES</SelectItem>
                      <SelectItem value="TripleDES">Triple DES</SelectItem>
                      <SelectItem value="Rabbit">Rabbit</SelectItem>
                      <SelectItem value="RC4">RC4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="ghost" size="sm" onClick={clear}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear All
                </Button>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="encrypt">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="encrypt">
                <Lock className="h-4 w-4 mr-2" />
                Encrypt
              </TabsTrigger>
              <TabsTrigger value="decrypt">
                <Unlock className="h-4 w-4 mr-2" />
                Decrypt
              </TabsTrigger>
            </TabsList>

            <TabsContent value="encrypt" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Encrypt Text</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="encryptText">Plain Text</Label>
                    <Textarea
                      id="encryptText"
                      value={encryptText}
                      onChange={(e) => setEncryptText(e.target.value)}
                      placeholder="Enter text to encrypt..."
                      rows={4}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="encryptKey">Secret Key</Label>
                    <Input
                      id="encryptKey"
                      type="password"
                      value={encryptKey}
                      onChange={(e) => setEncryptKey(e.target.value)}
                      placeholder="Enter encryption key"
                      className="mt-1"
                    />
                  </div>

                  <Button onClick={encrypt} className="w-full">
                    <Lock className="h-4 w-4 mr-2" />
                    Encrypt
                  </Button>

                  {encryptedResult && (
                    <div>
                      <Label>Encrypted Result</Label>
                      <div className="relative mt-1">
                        <Textarea
                          value={encryptedResult}
                          readOnly
                          rows={4}
                          className="font-mono text-sm pr-12"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyResult(encryptedResult)}
                          className="absolute top-2 right-2"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="decrypt" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Decrypt Text</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="decryptText">Encrypted Text</Label>
                    <Textarea
                      id="decryptText"
                      value={decryptText}
                      onChange={(e) => setDecryptText(e.target.value)}
                      placeholder="Paste encrypted text..."
                      rows={4}
                      className="mt-1 font-mono text-sm"
                    />
                  </div>

                  <div>
                    <Label htmlFor="decryptKey">Secret Key</Label>
                    <Input
                      id="decryptKey"
                      type="password"
                      value={decryptKey}
                      onChange={(e) => setDecryptKey(e.target.value)}
                      placeholder="Enter decryption key"
                      className="mt-1"
                    />
                  </div>

                  <Button onClick={decrypt} className="w-full">
                    <Unlock className="h-4 w-4 mr-2" />
                    Decrypt
                  </Button>

                  {decryptedResult && (
                    <div>
                      <Label>Decrypted Result</Label>
                      <div className="relative mt-1">
                        <Textarea
                          value={decryptedResult}
                          readOnly
                          rows={4}
                          className="pr-12"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyResult(decryptedResult)}
                          className="absolute top-2 right-2"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Security Note</p>
              <p>
                All encryption/decryption is performed locally in your browser.
                Your data and keys are never sent to any server. Keep your
                secret key safe - without it, encrypted data cannot be
                recovered.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
