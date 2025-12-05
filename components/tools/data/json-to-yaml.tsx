"use client";

import { useState } from "react";
import { FileText, Copy, Download, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import yaml from "js-yaml";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

export function JsonToYaml() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [indent, setIndent] = useState(2);
  const [flowLevel, setFlowLevel] = useState(-1);
  const [sortKeys, setSortKeys] = useState(false);

  const convert = () => {
    if (!input.trim()) {
      toast.error("Enter JSON data");
      return;
    }

    try {
      const parsed = JSON.parse(input);
      const yamlStr = yaml.dump(parsed, {
        indent,
        flowLevel: flowLevel === -1 ? -1 : flowLevel,
        sortKeys,
        lineWidth: -1,
      });
      setOutput(yamlStr);
      setError("");
      toast.success("Converted to YAML");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Invalid JSON";
      setError(message);
      setOutput("");
      toast.error("Invalid JSON format");
    }
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    toast.success("Copied to clipboard");
  };

  const download = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/yaml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.yaml";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded");
  };

  const swap = () => {
    if (!output) return;
    setInput(output);
    setOutput("");
    setError("");
  };

  const loadSample = () => {
    setInput(
      JSON.stringify(
        {
          server: {
            host: "localhost",
            port: 8080,
            ssl: true,
          },
          database: {
            driver: "postgres",
            host: "db.example.com",
            port: 5432,
            credentials: {
              username: "admin",
              password: "secret123",
            },
          },
          features: ["authentication", "logging", "caching"],
          settings: {
            debug: false,
            max_connections: 100,
            timeout: 30,
          },
        },
        null,
        2
      )
    );
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <Label>Indent: {indent}</Label>
                  <Slider
                    value={[indent]}
                    onValueChange={([v]) => setIndent(v)}
                    min={1}
                    max={8}
                    step={1}
                    className="w-24"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="sortKeys"
                    checked={sortKeys}
                    onCheckedChange={setSortKeys}
                  />
                  <Label htmlFor="sortKeys">Sort keys</Label>
                </div>
                <Button variant="outline" size="sm" onClick={loadSample}>
                  Load Sample
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">JSON Input</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste JSON here..."
                  className="font-mono text-sm min-h-[350px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">YAML Output</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={swap}
                      disabled={!output}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copy}
                      disabled={!output}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={download}
                      disabled={!output}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {error ? (
                  <div className="p-4 bg-destructive/10 text-destructive rounded-lg font-mono text-sm">
                    {error}
                  </div>
                ) : (
                  <Textarea
                    value={output}
                    readOnly
                    placeholder="YAML output will appear here..."
                    className="font-mono text-sm min-h-[350px]"
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <Button onClick={convert} className="w-full">
            Convert to YAML
          </Button>
        </div>
      </div>
    </div>
  );
}
