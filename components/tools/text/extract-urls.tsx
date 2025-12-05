"use client";

import { useState, useMemo } from "react";
import { Link2, Copy, Trash2, Download, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export function ExtractURLs() {
  const [input, setInput] = useState("");
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [includeProtocol, setIncludeProtocol] = useState(true);

  const { urls, domains } = useMemo(() => {
    if (!input.trim()) return { urls: [], domains: {} };

    // URL regex pattern
    const urlRegex = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/gi;
    let found: string[] = Array.from(input.match(urlRegex) || []);

    // Clean up URLs (remove trailing punctuation)
    found = found.map((url) => url.replace(/[.,;:!?)]+$/, ""));

    // Remove protocol if not wanted
    if (!includeProtocol) {
      found = found.map((url) => url.replace(/^https?:\/\//, ""));
    }

    // Remove duplicates if enabled
    if (removeDuplicates) {
      found = [...new Set(found)];
    }

    // Extract and count domains
    const domainCounts: Record<string, number> = {};
    found.forEach((url) => {
      let domain = url;
      try {
        if (includeProtocol) {
          domain = new URL(url).hostname;
        } else {
          domain = url.split("/")[0];
        }
        domainCounts[domain] = (domainCounts[domain] || 0) + 1;
      } catch {
        // Invalid URL, skip
      }
    });

    return { urls: found, domains: domainCounts };
  }, [input, removeDuplicates, includeProtocol]);

  const copyUrls = async (format: "list" | "comma" | "json") => {
    let text = "";
    switch (format) {
      case "list":
        text = urls.join("\n");
        break;
      case "comma":
        text = urls.join(", ");
        break;
      case "json":
        text = JSON.stringify(urls, null, 2);
        break;
    }
    await navigator.clipboard.writeText(text);
    toast.success("URLs copied");
  };

  const downloadUrls = () => {
    const blob = new Blob([urls.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "urls.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("File downloaded");
  };

  const clear = () => {
    setInput("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    id="duplicates"
                    checked={removeDuplicates}
                    onCheckedChange={setRemoveDuplicates}
                  />
                  <Label
                    htmlFor="duplicates"
                    className="font-normal cursor-pointer"
                  >
                    Remove duplicates
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="protocol"
                    checked={includeProtocol}
                    onCheckedChange={setIncludeProtocol}
                  />
                  <Label
                    htmlFor="protocol"
                    className="font-normal cursor-pointer"
                  >
                    Include protocol (http/https)
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Input */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Input Text</Label>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste text containing URLs...

Example:
Check out https://example.com for more info.
Also visit http://docs.example.org/guide"
                  className="min-h-[350px]"
                />
              </CardContent>
            </Card>

            {/* Output */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>
                    Extracted URLs
                    {urls.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {urls.length}
                      </Badge>
                    )}
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={downloadUrls}
                    disabled={urls.length === 0}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>

                <div className="min-h-[250px] border rounded-md p-4 bg-muted/50 overflow-auto">
                  {urls.length > 0 ? (
                    <ul className="space-y-2">
                      {urls.map((url, index) => (
                        <li
                          key={index}
                          className="flex items-center gap-2 text-sm"
                        >
                          <a
                            href={includeProtocol ? url : `https://${url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline flex-1 truncate"
                          >
                            {url}
                          </a>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 shrink-0"
                            asChild
                          >
                            <a
                              href={includeProtocol ? url : `https://${url}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      Extracted URLs will appear here...
                    </p>
                  )}
                </div>

                {/* Copy Options */}
                {urls.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyUrls("list")}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy (Line by line)
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyUrls("comma")}
                    >
                      Copy (Comma separated)
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyUrls("json")}
                    >
                      Copy (JSON)
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Domain Stats */}
          {Object.keys(domains).length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Domain Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(domains)
                    .sort((a, b) => b[1] - a[1])
                    .map(([domain, count]) => (
                      <Badge
                        key={domain}
                        variant="secondary"
                        className="text-sm"
                      >
                        {domain}{" "}
                        <span className="ml-1 text-muted-foreground">
                          ({count})
                        </span>
                      </Badge>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
