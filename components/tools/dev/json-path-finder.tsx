"use client";

import { useState, useMemo } from "react";
import { Search, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export function JSONPathFinder() {
  const [jsonInput, setJsonInput] = useState("");
  const [pathQuery, setPathQuery] = useState("");
  const [foundPaths, setFoundPaths] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const findAllPaths = (obj: any, prefix = ""): string[] => {
    const paths: string[] = [];
    if (obj === null || obj === undefined) return paths;

    if (Array.isArray(obj)) {
      obj.forEach((item, index) => {
        paths.push(`${prefix}[${index}]`);
        paths.push(...findAllPaths(item, `${prefix}[${index}]`));
      });
    } else if (typeof obj === "object") {
      Object.keys(obj).forEach((key) => {
        const newPath = prefix ? `${prefix}.${key}` : key;
        paths.push(newPath);
        paths.push(...findAllPaths(obj[key], newPath));
      });
    }

    return paths;
  };

  const getValueByPath = (obj: any, path: string): any => {
    const parts = path.split(/[\.\[\]]/).filter((p) => p);
    let current = obj;
    for (const part of parts) {
      if (current === null || current === undefined) return undefined;
      if (part.match(/^\d+$/)) {
        current = current[parseInt(part)];
      } else {
        current = current[part];
      }
    }
    return current;
  };

  const searchPaths = () => {
    if (!jsonInput.trim()) {
      toast.error("Please enter JSON");
      return;
    }

    try {
      const data = JSON.parse(jsonInput);
      const allPaths = findAllPaths(data);

      if (pathQuery.trim()) {
        const filtered = allPaths.filter((path) =>
          path.toLowerCase().includes(pathQuery.toLowerCase())
        );
        setFoundPaths(filtered);
      } else {
        setFoundPaths(allPaths);
      }

      toast.success(`Found ${foundPaths.length} paths`);
    } catch (error: any) {
      toast.error(`Invalid JSON: ${error.message}`);
      setFoundPaths([]);
    }
  };

  const copyPath = async (path: string) => {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(true);
      toast.success("Path copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setJsonInput("");
    setPathQuery("");
    setFoundPaths([]);
    toast.success("Cleared");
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
                JSON Path Finder
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Find JSON paths and extract data
            </p>
          </div>

          {/* JSON Input */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>JSON Input</CardTitle>
                <Button variant="ghost" size="icon" onClick={clear}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='{"user": {"name": "John", "age": 30}}'
                className="min-h-[200px] font-mono text-sm"
              />
              <div className="flex gap-2">
                <Input
                  value={pathQuery}
                  onChange={(e) => setPathQuery(e.target.value)}
                  placeholder="Search paths (optional)..."
                  className="flex-1"
                />
                <Button onClick={searchPaths}>
                  <Search className="h-4 w-4 mr-2" />
                  Find Paths
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Found Paths */}
          {foundPaths.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Found Paths ({foundPaths.length})</CardTitle>
                <CardDescription>Click a path to copy</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {foundPaths.map((path, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 rounded border hover:bg-muted/50 cursor-pointer"
                      onClick={() => copyPath(path)}
                    >
                      <code className="font-mono text-sm">{path}</code>
                      <Button variant="ghost" size="icon">
                        {copied ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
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
