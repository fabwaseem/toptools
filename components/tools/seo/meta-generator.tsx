"use client";

import { useState } from "react";
import { Code, Copy, Check, Eye } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function MetaGenerator() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [author, setAuthor] = useState("");
  const [url, setUrl] = useState("");
  const [image, setImage] = useState("");
  const [siteName, setSiteName] = useState("");
  const [twitterHandle, setTwitterHandle] = useState("");
  const [copied, setCopied] = useState(false);

  const generateMetaTags = () => {
    let tags = "";

    // Basic Meta Tags
    if (title) {
      tags += `<title>${title}</title>\n`;
      tags += `<meta name="title" content="${title}">\n`;
    }
    if (description) {
      tags += `<meta name="description" content="${description}">\n`;
    }
    if (keywords) {
      tags += `<meta name="keywords" content="${keywords}">\n`;
    }
    if (author) {
      tags += `<meta name="author" content="${author}">\n`;
    }
    tags += `<meta name="robots" content="index, follow">\n`;
    tags += `<meta name="language" content="English">\n`;

    // Open Graph / Facebook
    tags += `\n<!-- Open Graph / Facebook -->\n`;
    tags += `<meta property="og:type" content="website">\n`;
    if (url) {
      tags += `<meta property="og:url" content="${url}">\n`;
    }
    if (title) {
      tags += `<meta property="og:title" content="${title}">\n`;
    }
    if (description) {
      tags += `<meta property="og:description" content="${description}">\n`;
    }
    if (image) {
      tags += `<meta property="og:image" content="${image}">\n`;
    }
    if (siteName) {
      tags += `<meta property="og:site_name" content="${siteName}">\n`;
    }

    // Twitter
    tags += `\n<!-- Twitter -->\n`;
    tags += `<meta property="twitter:card" content="summary_large_image">\n`;
    if (url) {
      tags += `<meta property="twitter:url" content="${url}">\n`;
    }
    if (title) {
      tags += `<meta property="twitter:title" content="${title}">\n`;
    }
    if (description) {
      tags += `<meta property="twitter:description" content="${description}">\n`;
    }
    if (image) {
      tags += `<meta property="twitter:image" content="${image}">\n`;
    }
    if (twitterHandle) {
      tags += `<meta property="twitter:site" content="${twitterHandle}">\n`;
      tags += `<meta property="twitter:creator" content="${twitterHandle}">\n`;
    }

    return tags;
  };

  const metaTags = generateMetaTags();

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(metaTags);
    setCopied(true);
    toast.success("Meta tags copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Input Form */}
            <div className="space-y-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Page Title *</Label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="My Awesome Website"
                      maxLength={60}
                    />
                    <p className={cn(
                      "text-xs",
                      title.length > 60 ? "text-red-500" : "text-muted-foreground"
                    )}>
                      {title.length}/60 characters (recommended)
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Description *</Label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="A brief description of your website..."
                      maxLength={160}
                    />
                    <p className={cn(
                      "text-xs",
                      description.length > 160 ? "text-red-500" : "text-muted-foreground"
                    )}>
                      {description.length}/160 characters (recommended)
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Keywords</Label>
                    <Input
                      value={keywords}
                      onChange={(e) => setKeywords(e.target.value)}
                      placeholder="keyword1, keyword2, keyword3"
                    />
                    <p className="text-xs text-muted-foreground">
                      Comma-separated keywords
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Author</Label>
                    <Input
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="John Doe"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Social Media</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Website URL</Label>
                    <Input
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://example.com"
                      type="url"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Image URL</Label>
                    <Input
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      type="url"
                    />
                    <p className="text-xs text-muted-foreground">
                      Recommended size: 1200x630 pixels
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Site Name</Label>
                    <Input
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      placeholder="My Website"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Twitter Handle</Label>
                    <Input
                      value={twitterHandle}
                      onChange={(e) => setTwitterHandle(e.target.value)}
                      placeholder="@username"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Output & Preview */}
            <div className="space-y-6">
              {/* Google Preview */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Google Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-white rounded-lg dark:bg-gray-100">
                    <p className="text-blue-800 text-lg hover:underline cursor-pointer truncate">
                      {title || "Page Title"}
                    </p>
                    <p className="text-green-700 text-sm truncate">
                      {url || "https://example.com"}
                    </p>
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {description || "This is where your meta description will appear. It should be between 150-160 characters for optimal display."}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Social Preview */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Social Media Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg overflow-hidden bg-white dark:bg-gray-100">
                    <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      {image ? (
                        <img
                          src={image}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <span className="text-gray-500 text-sm">
                          No image provided
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-xs text-gray-500 uppercase">
                        {siteName || "example.com"}
                      </p>
                      <p className="font-semibold text-gray-900 truncate">
                        {title || "Page Title"}
                      </p>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {description || "Page description..."}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Generated Code */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Generated Meta Tags</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyToClipboard}
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 mr-1 text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <pre className="p-4 rounded-lg bg-muted/50 overflow-x-auto text-xs font-mono whitespace-pre-wrap">
                    {metaTags}
                  </pre>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

