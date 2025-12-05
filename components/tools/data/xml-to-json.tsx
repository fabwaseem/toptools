"use client";

import { useState } from "react";
import { FileCode, Copy, Check, Trash2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function xmlToJson(xmlString: string): unknown {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, "text/xml");

  const errors = doc.getElementsByTagName("parsererror");
  if (errors.length > 0) {
    throw new Error("Invalid XML: " + errors[0].textContent);
  }

  function nodeToJson(node: Element): unknown {
    const result: Record<string, unknown> = {};

    // Handle attributes
    if (node.attributes.length > 0) {
      result["@attributes"] = {};
      for (let i = 0; i < node.attributes.length; i++) {
        const attr = node.attributes[i];
        (result["@attributes"] as Record<string, string>)[attr.name] = attr.value;
      }
    }

    // Handle child nodes
    const children = node.childNodes;
    let hasElementChildren = false;

    for (let i = 0; i < children.length; i++) {
      const child = children[i];

      if (child.nodeType === Node.ELEMENT_NODE) {
        hasElementChildren = true;
        const childElement = child as Element;
        const childJson = nodeToJson(childElement);

        if (result[childElement.tagName]) {
          // Convert to array if multiple children with same name
          if (!Array.isArray(result[childElement.tagName])) {
            result[childElement.tagName] = [result[childElement.tagName]];
          }
          (result[childElement.tagName] as unknown[]).push(childJson);
        } else {
          result[childElement.tagName] = childJson;
        }
      } else if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent?.trim();
        if (text) {
          if (!hasElementChildren) {
            return text;
          }
          result["#text"] = text;
        }
      }
    }

    // Return text content if no attributes and only text
    if (Object.keys(result).length === 0) {
      return node.textContent?.trim() || "";
    }

    return result;
  }

  const root = doc.documentElement;
  return { [root.tagName]: nodeToJson(root) };
}

export function XMLToJSON() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const convert = () => {
    try {
      const json = xmlToJson(input);
      setOutput(JSON.stringify(json, null, 2));
      setError(null);
      toast.success("Converted to JSON");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const copyOutput = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
    setOutput("");
    setError(null);
  };

  const sampleXML = () => {
    setInput(`<?xml version="1.0" encoding="UTF-8"?>
<person>
  <name>John Doe</name>
  <age>30</age>
  <email>john@example.com</email>
  <address>
    <street>123 Main St</street>
    <city>New York</city>
    <country>USA</country>
  </address>
  <hobbies>
    <hobby>Reading</hobby>
    <hobby>Coding</hobby>
    <hobby>Gaming</hobby>
  </hobbies>
</person>`);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-4 items-center justify-end">
                <Button onClick={convert}>
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Convert
                </Button>
                <Button variant="ghost" onClick={sampleXML}>
                  Sample
                </Button>
                <Button variant="ghost" onClick={clear}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Error */}
          {error && (
            <Card className="border-destructive">
              <CardContent className="p-4">
                <p className="text-destructive text-sm font-mono">{error}</p>
              </CardContent>
            </Card>
          )}

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <Label className="mb-2 block">Input (XML)</Label>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="<root><item>value</item></root>"
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Output (JSON)</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copyOutput}
                    disabled={!output}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <Textarea
                  value={output}
                  readOnly
                  className="min-h-[400px] font-mono text-sm bg-muted/50"
                  placeholder="JSON output will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

