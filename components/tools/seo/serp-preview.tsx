"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function SERPPreview() {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");

  const truncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + "...";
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
                SERP Preview
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Preview how your page looks in search results
            </p>
          </div>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>Page Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Your page title"
                  className="mt-1"
                  maxLength={60}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {title.length}/60 characters (recommended: 50-60)
                </p>
              </div>

              <div>
                <Label>URL</Label>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/page"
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
                  maxLength={160}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {description.length}/160 characters (recommended: 150-160)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle>SERP Preview</CardTitle>
              <CardDescription>
                How your page appears in Google search results
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg p-4 bg-white">
                {url && (
                  <p className="text-xs text-green-700 mb-1">{truncate(url, 60)}</p>
                )}
                <h3 className="text-xl text-blue-600 hover:underline cursor-pointer mb-1">
                  {title || "Your Page Title"}
                </h3>
                <p className="text-sm text-gray-600">
                  {description || "Your page description will appear here. Make it compelling and include relevant keywords."}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
