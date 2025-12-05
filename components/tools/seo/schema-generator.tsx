"use client";

import { useState } from "react";
import { Braces, Copy, Check } from "lucide-react";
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

export function SchemaMarkupGenerator() {
  const [schemaType, setSchemaType] = useState("Article");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [image, setImage] = useState("");
  const [author, setAuthor] = useState("");
  const [datePublished, setDatePublished] = useState("");
  const [copied, setCopied] = useState(false);

  const generateSchema = () => {
    const baseSchema: any = {
      "@context": "https://schema.org",
      "@type": schemaType,
    };

    if (name) baseSchema.name = name;
    if (description) baseSchema.description = description;
    if (url) baseSchema.url = url;
    if (image) baseSchema.image = image;
    if (author) baseSchema.author = { "@type": "Person", name: author };
    if (datePublished) baseSchema.datePublished = datePublished;

    return JSON.stringify(baseSchema, null, 2);
  };

  const copySchema = async () => {
    const schema = generateSchema();
    try {
      await navigator.clipboard.writeText(schema);
      setCopied(true);
      toast.success("Schema markup copied");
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
              <Braces className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Schema Markup Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate JSON-LD structured data
            </p>
          </div>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>Schema Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Schema Type</Label>
                <Select value={schemaType} onValueChange={setSchemaType}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Article">Article</SelectItem>
                    <SelectItem value="BlogPosting">Blog Post</SelectItem>
                    <SelectItem value="WebPage">Web Page</SelectItem>
                    <SelectItem value="Organization">Organization</SelectItem>
                    <SelectItem value="Person">Person</SelectItem>
                    <SelectItem value="Product">Product</SelectItem>
                    <SelectItem value="LocalBusiness">Local Business</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Name / Title</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name or title"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Description"
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div>
                <Label>URL</Label>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="mt-1"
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

              <div>
                <Label>Author Name</Label>
                <Input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Author name"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Date Published</Label>
                <Input
                  type="date"
                  value={datePublished}
                  onChange={(e) => setDatePublished(e.target.value)}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Generated Schema */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Generated JSON-LD Schema</CardTitle>
                <Button variant="outline" size="sm" onClick={copySchema}>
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
              <pre className="bg-muted p-4 rounded text-sm overflow-x-auto">
                <code>{generateSchema()}</code>
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
