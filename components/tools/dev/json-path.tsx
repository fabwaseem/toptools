"use client";

import { useState } from "react";
import { Search, Copy, FileJson } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function JsonPath() {
  const [json, setJson] = useState("");
  const [path, setPath] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const evaluatePath = () => {
    if (!json.trim()) {
      toast.error("Enter JSON data");
      return;
    }
    if (!path.trim()) {
      toast.error("Enter a path");
      return;
    }

    try {
      const data = JSON.parse(json);
      const pathResult = getValueByPath(data, path);
      setResult(JSON.stringify(pathResult, null, 2));
      setError("");
      toast.success("Path evaluated");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Invalid JSON or path";
      setError(message);
      setResult("");
      toast.error(message);
    }
  };

  const getValueByPath = (obj: unknown, pathStr: string): unknown => {
    // Support both dot notation and bracket notation
    // Examples: "user.name", "users[0]", "users[0].name", "data['key']"

    const normalizedPath = pathStr
      .replace(/\[(\d+)\]/g, ".$1") // Convert [0] to .0
      .replace(/\['([^']+)'\]/g, ".$1") // Convert ['key'] to .key
      .replace(/\["([^"]+)"\]/g, ".$1") // Convert ["key"] to .key
      .replace(/^\./, ""); // Remove leading dot

    const parts = normalizedPath.split(".");
    let current: unknown = obj;

    for (const part of parts) {
      if (current === null || current === undefined) {
        throw new Error(`Cannot access '${part}' of null/undefined`);
      }

      if (typeof current !== "object") {
        throw new Error(`Cannot access '${part}' of non-object`);
      }

      const isArray = Array.isArray(current);
      const isNumeric = /^\d+$/.test(part);

      if (isArray && isNumeric) {
        current = (current as unknown[])[parseInt(part)];
      } else if (!isArray && typeof current === "object") {
        current = (current as Record<string, unknown>)[part];
      } else {
        throw new Error(`Invalid path at '${part}'`);
      }
    }

    return current;
  };

  const copy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    toast.success("Copied");
  };

  const loadSample = () => {
    setJson(
      JSON.stringify(
        {
          store: {
            name: "Tech Store",
            products: [
              { id: 1, name: "Laptop", price: 999.99, inStock: true },
              { id: 2, name: "Mouse", price: 29.99, inStock: true },
              { id: 3, name: "Keyboard", price: 79.99, inStock: false },
            ],
            location: {
              city: "New York",
              country: "USA",
              coordinates: { lat: 40.7128, lng: -74.006 },
            },
          },
          metadata: {
            version: "1.0",
            lastUpdated: "2024-01-15",
          },
        },
        null,
        2
      )
    );
    setPath("store.products[0].name");
  };

  const pathExamples = [
    { path: "store.name", desc: "Get store name" },
    { path: "store.products[0]", desc: "Get first product" },
    { path: "store.products[1].price", desc: "Get second product price" },
    { path: "store.location.city", desc: "Get city" },
    { path: "store.location.coordinates.lat", desc: "Get latitude" },
    { path: "metadata.version", desc: "Get version" },
  ];

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={loadSample}>
              Load Sample
            </Button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* JSON Input */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileJson className="h-5 w-5" />
                  JSON Data
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={json}
                  onChange={(e) => setJson(e.target.value)}
                  placeholder="Paste your JSON here..."
                  className="font-mono text-sm min-h-[300px]"
                />
              </CardContent>
            </Card>

            {/* Result */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Result</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copy}
                    disabled={!result}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {error ? (
                  <div className="p-4 bg-destructive/10 text-destructive rounded-lg font-mono text-sm min-h-[300px]">
                    {error}
                  </div>
                ) : (
                  <Textarea
                    value={result}
                    readOnly
                    placeholder="Result will appear here..."
                    className="font-mono text-sm min-h-[300px]"
                  />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Path Input */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label htmlFor="path" className="sr-only">
                    Path
                  </Label>
                  <Input
                    id="path"
                    value={path}
                    onChange={(e) => setPath(e.target.value)}
                    placeholder="Enter path (e.g., store.products[0].name)"
                    className="font-mono"
                    onKeyDown={(e) => e.key === "Enter" && evaluatePath()}
                  />
                </div>
                <Button onClick={evaluatePath}>
                  <Search className="h-4 w-4 mr-2" />
                  Evaluate
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Path Examples */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Path Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {pathExamples.map((example) => (
                  <Button
                    key={example.path}
                    variant="outline"
                    size="sm"
                    className="justify-start h-auto py-2"
                    onClick={() => setPath(example.path)}
                  >
                    <div className="text-left">
                      <code className="text-xs">{example.path}</code>
                      <p className="text-xs text-muted-foreground">
                        {example.desc}
                      </p>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Syntax Help */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Path Syntax</p>
              <div className="grid gap-1 sm:grid-cols-2">
                <span>
                  <code className="bg-muted px-1 rounded">object.key</code> -
                  dot notation
                </span>
                <span>
                  <code className="bg-muted px-1 rounded">array[0]</code> -
                  array index
                </span>
                <span>
                  <code className="bg-muted px-1 rounded">
                    object[&apos;key&apos;]
                  </code>{" "}
                  - bracket notation
                </span>
                <span>
                  <code className="bg-muted px-1 rounded">a.b[0].c</code> -
                  nested paths
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
