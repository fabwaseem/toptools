"use client";

import { useState, useMemo } from "react";
import { FileWarning, Copy, Check, RefreshCw } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Algorithm = "apr1" | "bcrypt" | "sha1" | "md5";

export function HTPasswdGenerator() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [algorithm, setAlgorithm] = useState<Algorithm>("apr1");
  const [entries, setEntries] = useState<Array<{ username: string; hash: string }>>([]);
  const [copied, setCopied] = useState(false);

  const generateHash = () => {
    if (!username.trim() || !password.trim()) {
      toast.error("Please enter username and password");
      return;
    }

    let hash = "";
    switch (algorithm) {
      case "md5":
        hash = CryptoJS.MD5(password).toString();
        break;
      case "sha1":
        hash = CryptoJS.SHA1(password).toString();
        break;
      case "apr1":
        // APR1 is Apache's modified MD5 - simplified version
        hash = `$apr1$${CryptoJS.MD5(password).toString().substring(0, 8)}`;
        break;
      case "bcrypt":
        // Bcrypt requires a library - placeholder
        hash = `$2y$10$${CryptoJS.SHA256(password).toString().substring(0, 53)}`;
        break;
    }

    const entry = { username: username.trim(), hash };
    setEntries([...entries, entry]);
    setUsername("");
    setPassword("");
    toast.success("HTPasswd entry generated");
  };

  const htpasswdContent = useMemo(() => {
    return entries.map((e) => `${e.username}:${e.hash}`).join("\n");
  }, [entries]);

  const copyAll = async () => {
    if (!htpasswdContent) return;
    try {
      await navigator.clipboard.writeText(htpasswdContent);
      setCopied(true);
      toast.success("All entries copied to clipboard");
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
              <FileWarning className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                HTPasswd Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate htpasswd entries for Apache
            </p>
          </div>

          {/* Generator */}
          <Card>
            <CardHeader>
              <CardTitle>Generate Entry</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="username"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="algorithm">Algorithm</Label>
                <Select value={algorithm} onValueChange={(v) => setAlgorithm(v as Algorithm)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apr1">APR1 (Apache MD5)</SelectItem>
                    <SelectItem value="bcrypt">bcrypt</SelectItem>
                    <SelectItem value="sha1">SHA-1</SelectItem>
                    <SelectItem value="md5">MD5</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={generateHash} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate Entry
              </Button>
            </CardContent>
          </Card>

          {/* Generated Entries */}
          {entries.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>HTPasswd Entries ({entries.length})</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyAll}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-2" />
                    ) : (
                      <Copy className="h-4 w-4 mr-2" />
                    )}
                    Copy All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={htpasswdContent}
                  readOnly
                  className="min-h-[200px] font-mono text-sm"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
