"use client";

import { useState } from "react";
import {
  Globe,
  Search,
  RefreshCw,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface HeaderInfo {
  name: string;
  value: string;
  description?: string;
}

const HEADER_DESCRIPTIONS: Record<string, string> = {
  "content-type": "The media type of the resource",
  "content-length": "The size of the response body in bytes",
  "cache-control": "Directives for caching mechanisms",
  "content-encoding": "Compression algorithm used",
  server: "Server software handling the request",
  date: "Date and time the response was sent",
  expires: "Date/time after which the response is stale",
  "last-modified": "Last modification date of the resource",
  etag: "Unique identifier for this version of the resource",
  "x-powered-by": "Technology powering the server",
  "strict-transport-security": "HSTS policy for HTTPS enforcement",
  "content-security-policy": "XSS and injection attack prevention",
  "x-frame-options": "Clickjacking protection",
  "x-content-type-options": "MIME type sniffing prevention",
  "x-xss-protection": "XSS filter configuration",
  "referrer-policy": "Referrer information policy",
  "access-control-allow-origin": "CORS allowed origins",
  "set-cookie": "Cookie to be stored by client",
  vary: "Headers that affect cache behavior",
  connection: "Connection management options",
  "transfer-encoding": "Transfer encoding of the body",
  "accept-ranges": "Range request support indicator",
  age: "Time in seconds the object was in cache",
  location: "Redirect target URL",
};

export function HttpHeaders() {
  const [url, setUrl] = useState("");
  const [headers, setHeaders] = useState<HeaderInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const fetchHeaders = async () => {
    if (!url.trim()) {
      toast.error("Enter a URL");
      return;
    }

    let testUrl = url;
    if (!testUrl.startsWith("http://") && !testUrl.startsWith("https://")) {
      testUrl = "https://" + testUrl;
    }

    setIsLoading(true);
    setError("");
    setHeaders([]);

    try {
      // Use a CORS proxy or fetch API
      // Note: Due to CORS, this will only work for certain URLs
      // In production, you'd use a backend proxy
      const response = await fetch(testUrl, {
        method: "HEAD",
        mode: "cors",
      });

      const headerList: HeaderInfo[] = [];
      response.headers.forEach((value, name) => {
        headerList.push({
          name,
          value,
          description: HEADER_DESCRIPTIONS[name.toLowerCase()],
        });
      });

      if (headerList.length === 0) {
        setError(
          "No headers could be retrieved. This may be due to CORS restrictions."
        );
      } else {
        setHeaders(headerList);
        toast.success(`Retrieved ${headerList.length} headers`);
      }
    } catch (err) {
      setError(
        "Failed to fetch headers. This is likely due to CORS restrictions. " +
          "Try testing your own domain or use developer tools in your browser."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const copy = async (text: string, name: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(name);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = async () => {
    const text = headers.map((h) => `${h.name}: ${h.value}`).join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("All headers copied");
  };

  const getSecurityColor = (name: string): string => {
    const securityHeaders = [
      "strict-transport-security",
      "content-security-policy",
      "x-frame-options",
      "x-content-type-options",
      "x-xss-protection",
    ];
    if (securityHeaders.includes(name.toLowerCase())) {
      return "text-green-500";
    }
    return "";
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* URL Input */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label htmlFor="url" className="sr-only">
                    URL
                  </Label>
                  <Input
                    id="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Enter URL (e.g., example.com)"
                    onKeyDown={(e) => e.key === "Enter" && fetchHeaders()}
                  />
                </div>
                <Button onClick={fetchHeaders} disabled={isLoading}>
                  {isLoading ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Check
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Error */}
          {error && (
            <Card className="border-destructive">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-destructive">Error</p>
                    <p className="text-sm text-muted-foreground">{error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Headers */}
          {headers.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Response Headers ({headers.length})
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={copyAll}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {headers.map((header) => (
                    <div key={header.name} className="p-3 bg-muted rounded-lg">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p
                            className={`font-mono text-sm font-medium ${getSecurityColor(
                              header.name
                            )}`}
                          >
                            {header.name}
                          </p>
                          <p className="font-mono text-xs text-muted-foreground break-all mt-1">
                            {header.value}
                          </p>
                          {header.description && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {header.description}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copy(header.value, header.name)}
                        >
                          {copied === header.name ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Note</p>
              <p>
                Due to browser security restrictions (CORS), headers can only be
                retrieved from URLs that allow cross-origin requests. For
                complete header inspection, use your browser&apos;s developer
                tools (Network tab) or a command-line tool like curl.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
