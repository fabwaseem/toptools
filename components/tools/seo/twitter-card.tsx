"use client";

import { useState } from "react";
import { Twitter, Copy, Check } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TwitterCardGenerator() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [cardType, setCardType] = useState("summary_large_image");
  const [copied, setCopied] = useState(false);

  const generateMetaTags = () => {
    return `<!-- Twitter Card Meta Tags -->
<meta name="twitter:card" content="${cardType}">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
${image ? `<meta name="twitter:image" content="${image}">` : ""}`;
  };

  const copyMetaTags = async () => {
    const tags = generateMetaTags();
    try {
      await navigator.clipboard.writeText(tags);
      setCopied(true);
      toast.success("Meta tags copied");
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
              <Twitter className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Twitter Card Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate Twitter Card meta tags
            </p>
          </div>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>Card Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Card Type</Label>
                <Select value={cardType} onValueChange={setCardType}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="summary">Summary</SelectItem>
                    <SelectItem value="summary_large_image">Summary with Large Image</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Your page title"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="A brief description of your page"
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div>
                <Label>Image URL</Label>
                <Input
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          {(title || description) && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Preview</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyMetaTags}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-2" />
                    ) : (
                      <Copy className="h-4 w-4 mr-2" />
                    )}
                    Copy Meta Tags
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg p-4 bg-white max-w-md">
                  {image && (
                    <img src={image} alt={title} className="w-full rounded mb-3" onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }} />
                  )}
                  <h3 className="font-bold text-lg mb-1">{title || "Title"}</h3>
                  <p className="text-sm text-muted-foreground">{description || "Description"}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Generated Code */}
          {(title || description) && (
            <Card>
              <CardHeader>
                <CardTitle>Generated Meta Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded text-sm overflow-x-auto">
                  <code>{generateMetaTags()}</code>
                </pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
