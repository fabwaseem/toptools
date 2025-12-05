"use client";

import { useState } from "react";
import { Search, Loader2, Copy, Check } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

type RecordType = "A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS" | "SOA";

export function DNSLookup() {
  const [domain, setDomain] = useState("");
  const [recordType, setRecordType] = useState<RecordType>("A");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Array<{ type: string; value: string }>>([]);
  const [copied, setCopied] = useState(false);

  const lookup = async () => {
    if (!domain.trim()) {
      toast.error("Please enter a domain");
      return;
    }

    setLoading(true);
    setResults([]);

    try {
      // Note: DNS lookup requires server-side API
      // This is a placeholder implementation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Placeholder results
      const placeholderResults = [
        { type: recordType, value: recordType === "A" ? "192.0.2.1" : recordType === "AAAA" ? "2001:db8::1" : "example.com" },
      ];

      setResults(placeholderResults);
      toast.success("DNS lookup completed (placeholder - requires server API)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyResult = async () => {
    const text = results.map((r) => `${r.type}: ${r.value}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Results copied");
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
              <Search className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                DNS Lookup
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Query DNS records for any domain
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>DNS Query</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="domain">Domain</Label>
                  <Input
                    id="domain"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && lookup()}
                    placeholder="example.com"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="record-type">Record Type</Label>
                  <Select value={recordType} onValueChange={(v) => setRecordType(v as RecordType)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="AAAA">AAAA</SelectItem>
                      <SelectItem value="CNAME">CNAME</SelectItem>
                      <SelectItem value="MX">MX</SelectItem>
                      <SelectItem value="TXT">TXT</SelectItem>
                      <SelectItem value="NS">NS</SelectItem>
                      <SelectItem value="SOA">SOA</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={lookup} disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-2" />
                )}
                Lookup DNS
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {results.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>DNS Records</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyResult}>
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
                <div className="space-y-2">
                  {results.map((result, index) => (
                    <div key={index} className="p-3 rounded-lg border flex items-center justify-between">
                      <Badge variant="outline">{result.type}</Badge>
                      <code className="font-mono text-sm ml-4">{result.value}</code>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About DNS Lookup</AlertTitle>
            <AlertDescription>
              DNS lookup requires server-side API access. This tool demonstrates the interface.
              For production use, implement a backend API endpoint that performs DNS queries.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
