"use client";

import { useState, useMemo } from "react";
import { AtSign, Copy, Check, Trash2, Download } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export function ExtractEmails() {
  const [input, setInput] = useState("");
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [sortAlphabetically, setSortAlphabetically] = useState(false);
  const [copied, setCopied] = useState(false);

  const { emails, domains } = useMemo(() => {
    if (!input.trim()) return { emails: [], domains: {} };

    // Email regex pattern
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    let found: string[] = Array.from(input.match(emailRegex) || []);

    // Remove duplicates if enabled
    if (removeDuplicates) {
      found = [...new Set(found.map((e) => e.toLowerCase()))];
    }

    // Sort if enabled
    if (sortAlphabetically) {
      found.sort((a, b) => a.localeCompare(b));
    }

    // Count domains
    const domainCounts: Record<string, number> = {};
    found.forEach((email) => {
      const domain = email.split("@")[1];
      domainCounts[domain] = (domainCounts[domain] || 0) + 1;
    });

    return { emails: found, domains: domainCounts };
  }, [input, removeDuplicates, sortAlphabetically]);

  const copyEmails = async (format: "list" | "comma" | "semicolon") => {
    let text = "";
    switch (format) {
      case "list":
        text = emails.join("\n");
        break;
      case "comma":
        text = emails.join(", ");
        break;
      case "semicolon":
        text = emails.join("; ");
        break;
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Emails copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadEmails = () => {
    const blob = new Blob([emails.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "emails.txt";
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
                    id="sort"
                    checked={sortAlphabetically}
                    onCheckedChange={setSortAlphabetically}
                  />
                  <Label htmlFor="sort" className="font-normal cursor-pointer">
                    Sort alphabetically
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
                  placeholder="Paste text containing email addresses...

Example:
Contact us at support@example.com or sales@example.com
John's email: john.doe@company.org"
                  className="min-h-[350px]"
                />
              </CardContent>
            </Card>

            {/* Output */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>
                    Extracted Emails
                    {emails.length > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {emails.length}
                      </Badge>
                    )}
                  </Label>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={downloadEmails}
                      disabled={emails.length === 0}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={emails.join("\n")}
                  readOnly
                  className="min-h-[250px] font-mono text-sm bg-muted/50"
                  placeholder="Extracted emails will appear here..."
                />

                {/* Copy Options */}
                {emails.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyEmails("list")}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy (Line by line)
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyEmails("comma")}
                    >
                      Copy (Comma separated)
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyEmails("semicolon")}
                    >
                      Copy (Semicolon separated)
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
