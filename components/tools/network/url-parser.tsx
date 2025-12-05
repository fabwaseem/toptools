"use client";

import { useState, useMemo } from "react";
import { Link, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface URLParts {
  protocol: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
  host: string;
  searchParams: [string, string][];
}

function parseURL(urlString: string): URLParts | null {
  try {
    const url = new URL(urlString);
    return {
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port,
      pathname: url.pathname,
      search: url.search,
      hash: url.hash,
      origin: url.origin,
      host: url.host,
      searchParams: Array.from(url.searchParams.entries()),
    };
  } catch {
    return null;
  }
}

export function URLParser() {
  const [url, setUrl] = useState(
    "https://www.example.com:8080/path/to/page?name=John&age=30&city=NYC#section1"
  );
  const [copied, setCopied] = useState<string | null>(null);

  const parsed = useMemo(() => parseURL(url), [url]);

  const copyValue = async (value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(value);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const clear = () => {
    setUrl("");
  };

  const loadSamples = (sample: string) => {
    const samples: Record<string, string> = {
      basic: "https://example.com/page",
      complex:
        "https://www.example.com:8080/path/to/page?name=John&age=30&city=NYC#section1",
      encoded: "https://example.com/search?q=hello%20world&lang=en",
      api: "https://api.example.com/v1/users/123?include=profile,posts&limit=10",
    };
    setUrl(samples[sample] || samples.basic);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Label>URL</Label>
                <Button variant="ghost" size="sm" onClick={clear}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              </div>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/path?query=value#hash"
                className="font-mono"
              />
              <div className="flex gap-2 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadSamples("basic")}
                >
                  Basic
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadSamples("complex")}
                >
                  Complex
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadSamples("encoded")}
                >
                  Encoded
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadSamples("api")}
                >
                  API
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Error State */}
          {url && !parsed && (
            <Card className="border-destructive">
              <CardContent className="p-4 text-destructive">
                Invalid URL format. Please enter a valid URL.
              </CardContent>
            </Card>
          )}

          {/* Parsed Results */}
          {parsed && (
            <>
              {/* Main Components */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">URL Components</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <URLPart
                    label="Protocol"
                    value={parsed.protocol}
                    onCopy={() => copyValue(parsed.protocol)}
                    copied={copied === parsed.protocol}
                  />
                  <URLPart
                    label="Hostname"
                    value={parsed.hostname}
                    onCopy={() => copyValue(parsed.hostname)}
                    copied={copied === parsed.hostname}
                  />
                  {parsed.port && (
                    <URLPart
                      label="Port"
                      value={parsed.port}
                      onCopy={() => copyValue(parsed.port)}
                      copied={copied === parsed.port}
                    />
                  )}
                  <URLPart
                    label="Host"
                    value={parsed.host}
                    onCopy={() => copyValue(parsed.host)}
                    copied={copied === parsed.host}
                  />
                  <URLPart
                    label="Origin"
                    value={parsed.origin}
                    onCopy={() => copyValue(parsed.origin)}
                    copied={copied === parsed.origin}
                  />
                  <URLPart
                    label="Pathname"
                    value={parsed.pathname || "/"}
                    onCopy={() => copyValue(parsed.pathname || "/")}
                    copied={copied === (parsed.pathname || "/")}
                  />
                  {parsed.search && (
                    <URLPart
                      label="Search (Query String)"
                      value={parsed.search}
                      onCopy={() => copyValue(parsed.search)}
                      copied={copied === parsed.search}
                    />
                  )}
                  {parsed.hash && (
                    <URLPart
                      label="Hash (Fragment)"
                      value={parsed.hash}
                      onCopy={() => copyValue(parsed.hash)}
                      copied={copied === parsed.hash}
                    />
                  )}
                </CardContent>
              </Card>

              {/* Query Parameters */}
              {parsed.searchParams.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">
                      Query Parameters ({parsed.searchParams.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {parsed.searchParams.map(([key, value], index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-muted rounded-lg"
                        >
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">{key}</Badge>
                            <span className="font-mono text-sm">=</span>
                            <span className="font-mono text-sm break-all">
                              {decodeURIComponent(value)}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyValue(`${key}=${value}`)}
                          >
                            {copied === `${key}=${value}` ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Visual Breakdown */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Visual Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-muted rounded-lg overflow-x-auto">
                    <div className="font-mono text-sm whitespace-nowrap">
                      <span className="text-blue-500">{parsed.protocol}</span>
                      <span className="text-gray-500">//</span>
                      <span className="text-green-500">{parsed.hostname}</span>
                      {parsed.port && (
                        <>
                          <span className="text-gray-500">:</span>
                          <span className="text-orange-500">{parsed.port}</span>
                        </>
                      )}
                      <span className="text-purple-500">{parsed.pathname}</span>
                      {parsed.search && (
                        <span className="text-yellow-600">{parsed.search}</span>
                      )}
                      {parsed.hash && (
                        <span className="text-pink-500">{parsed.hash}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 mt-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded" />
                      <span>Protocol</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded" />
                      <span>Hostname</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-orange-500 rounded" />
                      <span>Port</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-purple-500 rounded" />
                      <span>Path</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-yellow-600 rounded" />
                      <span>Query</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-pink-500 rounded" />
                      <span>Hash</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function URLPart({
  label,
  value,
  onCopy,
  copied,
}: {
  label: string;
  value: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
      <div>
        <span className="text-sm text-muted-foreground">{label}</span>
        <p className="font-mono text-sm break-all">{value}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={onCopy}>
        {copied ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
