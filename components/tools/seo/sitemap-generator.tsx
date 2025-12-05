"use client";

import { useState } from "react";
import { FileText, Plus, Trash2, Copy, Check, Download } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SitemapUrl {
  id: string;
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

const CHANGEFREQS = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];
const PRIORITIES = ["1.0", "0.9", "0.8", "0.7", "0.6", "0.5", "0.4", "0.3", "0.2", "0.1"];

export function SitemapGenerator() {
  const [baseUrl, setBaseUrl] = useState("https://example.com");
  const [urls, setUrls] = useState<SitemapUrl[]>([
    { id: "1", loc: "/", lastmod: new Date().toISOString().split("T")[0], changefreq: "weekly", priority: "1.0" },
    { id: "2", loc: "/about", lastmod: new Date().toISOString().split("T")[0], changefreq: "monthly", priority: "0.8" },
    { id: "3", loc: "/contact", lastmod: new Date().toISOString().split("T")[0], changefreq: "monthly", priority: "0.5" },
  ]);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const addUrl = () => {
    setUrls((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        loc: "/new-page",
        lastmod: new Date().toISOString().split("T")[0],
        changefreq: "monthly",
        priority: "0.5",
      },
    ]);
  };

  const removeUrl = (id: string) => {
    setUrls((prev) => prev.filter((u) => u.id !== id));
  };

  const updateUrl = (id: string, field: keyof SitemapUrl, value: string) => {
    setUrls((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: value } : u))
    );
  };

  const generate = () => {
    if (!baseUrl.trim()) {
      toast.error("Enter a base URL");
      return;
    }

    const base = baseUrl.replace(/\/+$/, "");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${base}${url.loc.startsWith("/") ? url.loc : "/" + url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

    setOutput(xml);
    toast.success("Sitemap generated");
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const download = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sitemap.xml";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded");
  };

  const loadFromText = () => {
    const text = prompt("Enter URLs (one per line):");
    if (!text) return;

    const newUrls = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((loc) => ({
        id: Date.now().toString() + Math.random(),
        loc: loc.startsWith("/") ? loc : "/" + loc,
        lastmod: new Date().toISOString().split("T")[0],
        changefreq: "monthly",
        priority: "0.5",
      }));

    setUrls((prev) => [...prev, ...newUrls]);
    toast.success(`Added ${newUrls.length} URLs`);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Base URL */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Label htmlFor="base">Base URL</Label>
                  <Input
                    id="base"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="mt-1"
                  />
                </div>
                <Button variant="outline" onClick={loadFromText}>
                  Bulk Add URLs
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* URLs */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">URLs ({urls.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {urls.map((url) => (
                <div
                  key={url.id}
                  className="flex items-center gap-2 p-3 bg-muted rounded-lg flex-wrap"
                >
                  <Input
                    value={url.loc}
                    onChange={(e) => updateUrl(url.id, "loc", e.target.value)}
                    placeholder="/page"
                    className="flex-1 min-w-[150px]"
                  />
                  <Input
                    type="date"
                    value={url.lastmod}
                    onChange={(e) => updateUrl(url.id, "lastmod", e.target.value)}
                    className="w-36"
                  />
                  <Select
                    value={url.changefreq}
                    onValueChange={(v) => updateUrl(url.id, "changefreq", v)}
                  >
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CHANGEFREQS.map((freq) => (
                        <SelectItem key={freq} value={freq}>
                          {freq}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={url.priority}
                    onValueChange={(v) => updateUrl(url.id, "priority", v)}
                  >
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeUrl(url.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <Button onClick={addUrl} variant="outline" className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add URL
              </Button>
            </CardContent>
          </Card>

          <Button onClick={generate} className="w-full">
            Generate Sitemap
          </Button>

          {/* Output */}
          {output && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Generated Sitemap</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={copy}>
                      {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={download}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={output}
                  readOnly
                  className="font-mono text-xs min-h-[300px]"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

