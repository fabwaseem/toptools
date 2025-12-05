"use client";

import { useState, useMemo } from "react";
import { FileCode, Copy, Check, Trash2 } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export function XMLFormatter() {
  const [xmlInput, setXmlInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatted = useMemo(() => {
    if (!xmlInput.trim()) return "";

    try {
      setError(null);
      return formatXML(xmlInput);
    } catch (err: any) {
      setError(err.message);
      return "";
    }
  }, [xmlInput]);

  const formatXML = (xml: string): string => {
    let formatted = "";
    let indent = 0;
    const tab = "  ";

    xml = xml.replace(/>\s*</g, "><");

    const parts = xml.split(/>\s*</);
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part) continue;

      if (part.startsWith("</")) {
        indent--;
        formatted += tab.repeat(Math.max(0, indent)) + "<" + part + ">\n";
      } else if (part.endsWith("/")) {
        formatted += tab.repeat(Math.max(0, indent)) + "<" + part + ">\n";
      } else {
        formatted += tab.repeat(Math.max(0, indent)) + "<" + part + ">\n";
        if (!part.endsWith("/") && !part.startsWith("?")) {
          indent++;
        }
      }
    }

    return formatted.trim();
  };

  const copyResult = async () => {
    if (!formatted) return;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setXmlInput("");
    setError(null);
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <FileCode className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                XML Formatter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Format and validate XML documents
            </p>
          </div>

          {/* Converter */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>XML Input</CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={xmlInput}
                  onChange={(e) => setXmlInput(e.target.value)}
                  placeholder='<root><item>value</item></root>'
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Formatted XML</CardTitle>
                  <Button variant="ghost" size="icon" onClick={copyResult} disabled={!formatted}>
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {error ? (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ) : (
                  <Textarea
                    value={formatted}
                    readOnly
                    className="min-h-[400px] font-mono text-sm bg-muted"
                    placeholder="Formatted XML will appear here..."
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
