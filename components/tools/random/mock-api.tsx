"use client";

import { useState } from "react";
import { Webhook, Copy, RefreshCw, Download } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ResponseType = "users" | "posts" | "products" | "custom";

export function MockAPIGenerator() {
  const [responseType, setResponseType] = useState<ResponseType>("users");
  const [count, setCount] = useState("5");
  const [customSchema, setCustomSchema] = useState("");
  const [generated, setGenerated] = useState("");

  const generateUsers = (num: number) => {
    const users = Array.from({ length: num }, (_, i) => ({
      id: i + 1,
      name: `User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      age: Math.floor(Math.random() * 50) + 18,
      active: Math.random() > 0.5,
    }));
    return JSON.stringify({ users }, null, 2);
  };

  const generatePosts = (num: number) => {
    const posts = Array.from({ length: num }, (_, i) => ({
      id: i + 1,
      title: `Post Title ${i + 1}`,
      content: `This is the content of post ${i + 1}`,
      author: `Author ${i + 1}`,
      createdAt: new Date().toISOString(),
      likes: Math.floor(Math.random() * 100),
    }));
    return JSON.stringify({ posts }, null, 2);
  };

  const generateProducts = (num: number) => {
    const products = Array.from({ length: num }, (_, i) => ({
      id: i + 1,
      name: `Product ${i + 1}`,
      price: (Math.random() * 1000 + 10).toFixed(2),
      category: ["Electronics", "Clothing", "Food", "Books"][Math.floor(Math.random() * 4)],
      inStock: Math.random() > 0.3,
    }));
    return JSON.stringify({ products }, null, 2);
  };

  const generate = () => {
    const num = parseInt(count) || 5;
    let result = "";

    switch (responseType) {
      case "users":
        result = generateUsers(num);
        break;
      case "posts":
        result = generatePosts(num);
        break;
      case "products":
        result = generateProducts(num);
        break;
      case "custom":
        if (!customSchema.trim()) {
          toast.error("Please enter a custom schema");
          return;
        }
        try {
          const schema = JSON.parse(customSchema);
          result = JSON.stringify(schema, null, 2);
        } catch {
          toast.error("Invalid JSON schema");
          return;
        }
        break;
    }

    setGenerated(result);
    toast.success("Mock API response generated");
  };

  const copyResult = async () => {
    if (!generated) {
      toast.error("No data to copy");
      return;
    }
    try {
      await navigator.clipboard.writeText(generated);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const downloadJSON = () => {
    if (!generated) return;
    const blob = new Blob([generated], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mock-api-${responseType}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("File downloaded");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Webhook className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Mock API Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate mock JSON API responses
            </p>
          </div>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Response Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={responseType} onValueChange={(v) => setResponseType(v as ResponseType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="users">Users</SelectItem>
                  <SelectItem value="posts">Posts</SelectItem>
                  <SelectItem value="products">Products</SelectItem>
                  <SelectItem value="custom">Custom JSON</SelectItem>
                </SelectContent>
              </Select>

              {responseType !== "custom" && (
                <div>
                  <Label htmlFor="count">Count</Label>
                  <Input
                    id="count"
                    type="number"
                    min="1"
                    max="100"
                    value={count}
                    onChange={(e) => setCount(e.target.value)}
                    className="mt-1"
                  />
                </div>
              )}

              {responseType === "custom" && (
                <div>
                  <Label htmlFor="schema">Custom JSON Schema</Label>
                  <Textarea
                    id="schema"
                    value={customSchema}
                    onChange={(e) => setCustomSchema(e.target.value)}
                    placeholder='{"users": [{"id": 1, "name": "John"}]}'
                    className="mt-1 font-mono min-h-[200px]"
                  />
                </div>
              )}

              <Button onClick={generate} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate Mock API
              </Button>
            </CardContent>
          </Card>

          {/* Generated Response */}
          {generated && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Mock API Response</CardTitle>
                  <div className="flex gap-2">
                    <Button onClick={copyResult} variant="outline" size="sm">
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button onClick={downloadJSON} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
                <CardDescription>JSON response</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={generated}
                  readOnly
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
