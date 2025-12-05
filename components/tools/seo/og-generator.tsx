"use client";

import { useState } from "react";
import { Share2, Copy, Check, Eye } from "lucide-react";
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

export function OpenGraphGenerator() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [siteName, setSiteName] = useState("");
  const [type, setType] = useState("website");
  const [locale, setLocale] = useState("en_US");
  const [copied, setCopied] = useState(false);

  const generateTags = (): string => {
    let tags = "<!-- Open Graph Meta Tags -->\n";

    if (title) tags += `<meta property="og:title" content="${title}" />\n`;
    if (description)
      tags += `<meta property="og:description" content="${description}" />\n`;
    if (url) tags += `<meta property="og:url" content="${url}" />\n`;
    if (imageUrl)
      tags += `<meta property="og:image" content="${imageUrl}" />\n`;
    if (siteName)
      tags += `<meta property="og:site_name" content="${siteName}" />\n`;
    tags += `<meta property="og:type" content="${type}" />\n`;
    tags += `<meta property="og:locale" content="${locale}" />\n`;

    return tags;
  };

  const copyTags = async () => {
    const tags = generateTags();
    await navigator.clipboard.writeText(tags);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Form */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Open Graph Properties</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Your Page Title"
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {title.length}/60 characters (recommended)
                  </p>
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="A brief description of your page..."
                    className="mt-1"
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {description.length}/155 characters (recommended)
                  </p>
                </div>

                <div>
                  <Label htmlFor="url">Page URL *</Label>
                  <Input
                    id="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/page"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="image">Image URL</Label>
                  <Input
                    id="image"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Recommended: 1200x630 pixels
                  </p>
                </div>

                <div>
                  <Label htmlFor="siteName">Site Name</Label>
                  <Input
                    id="siteName"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    placeholder="Your Site Name"
                    className="mt-1"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Type</Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="website">Website</SelectItem>
                        <SelectItem value="article">Article</SelectItem>
                        <SelectItem value="blog">Blog</SelectItem>
                        <SelectItem value="product">Product</SelectItem>
                        <SelectItem value="profile">Profile</SelectItem>
                        <SelectItem value="video.other">Video</SelectItem>
                        <SelectItem value="music.song">Music</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Locale</Label>
                    <Select value={locale} onValueChange={setLocale}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en_US">English (US)</SelectItem>
                        <SelectItem value="en_GB">English (UK)</SelectItem>
                        <SelectItem value="es_ES">Spanish</SelectItem>
                        <SelectItem value="fr_FR">French</SelectItem>
                        <SelectItem value="de_DE">German</SelectItem>
                        <SelectItem value="pt_BR">
                          Portuguese (Brazil)
                        </SelectItem>
                        <SelectItem value="ja_JP">Japanese</SelectItem>
                        <SelectItem value="zh_CN">
                          Chinese (Simplified)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Preview */}
            <div className="space-y-6">
              {/* Social Preview */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Social Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg overflow-hidden">
                    {imageUrl && (
                      <div className="aspect-[1.91/1] bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                    )}
                    <div className="p-4 bg-muted/50">
                      <p className="text-xs text-muted-foreground uppercase">
                        {url ? new URL(url).hostname : "example.com"}
                      </p>
                      <h3 className="font-semibold line-clamp-2 mt-1">
                        {title || "Your Page Title"}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {description || "A brief description of your page..."}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Generated Tags */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Generated Tags</CardTitle>
                    <Button variant="outline" size="sm" onClick={copyTags}>
                      {copied ? (
                        <Check className="h-4 w-4 mr-1 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4 mr-1" />
                      )}
                      Copy
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-xs font-mono whitespace-pre">
                    {generateTags()}
                  </pre>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Tips */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Best Practices</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Title should be under 60 characters</li>
                <li>• Description should be 155-200 characters</li>
                <li>
                  • Image should be at least 1200x630 pixels for best display
                </li>
                <li>• Always use absolute URLs for images</li>
                <li>• Test your tags using Facebook&apos;s Sharing Debugger</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
