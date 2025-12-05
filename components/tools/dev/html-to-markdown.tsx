"use client";

import { useState, useMemo } from "react";
import { FileText, Copy, Check, Trash2, ArrowLeftRight } from "lucide-react";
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

export function HTMLtoMarkdown() {
  const [htmlInput, setHtmlInput] = useState("");
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(() => {
    if (!htmlInput.trim()) return "";

    let md = htmlInput;

    // Headers
    md = md.replace(/<h1[^>]*>(.*?)<\/h1>/gi, "# $1\n");
    md = md.replace(/<h2[^>]*>(.*?)<\/h2>/gi, "## $1\n");
    md = md.replace(/<h3[^>]*>(.*?)<\/h3>/gi, "### $1\n");
    md = md.replace(/<h4[^>]*>(.*?)<\/h4>/gi, "#### $1\n");
    md = md.replace(/<h5[^>]*>(.*?)<\/h5>/gi, "##### $1\n");
    md = md.replace(/<h6[^>]*>(.*?)<\/h6>/gi, "###### $1\n");

    // Bold and Italic
    md = md.replace(/<strong[^>]*>(.*?)<\/strong>/gi, "**$1**");
    md = md.replace(/<b[^>]*>(.*?)<\/b>/gi, "**$1**");
    md = md.replace(/<em[^>]*>(.*?)<\/em>/gi, "*$1*");
    md = md.replace(/<i[^>]*>(.*?)<\/i>/gi, "*$1*");

    // Links
    md = md.replace(/<a[^>]*href=["']([^"']*)["'][^>]*>(.*?)<\/a>/gi, "[$2]($1)");

    // Images
    md = md.replace(/<img[^>]*src=["']([^"']*)["'][^>]*alt=["']([^"']*)["'][^>]*>/gi, "![$2]($1)");
    md = md.replace(/<img[^>]*src=["']([^"']*)["'][^>]*>/gi, "![]($1)");

    // Lists
    md = md.replace(/<ul[^>]*>/gi, "");
    md = md.replace(/<\/ul>/gi, "\n");
    md = md.replace(/<ol[^>]*>/gi, "");
    md = md.replace(/<\/ol>/gi, "\n");
    md = md.replace(/<li[^>]*>(.*?)<\/li>/gi, "- $1\n");

    // Code
    md = md.replace(/<code[^>]*>(.*?)<\/code>/gi, "`$1`");
    md = md.replace(/<pre[^>]*>(.*?)<\/pre>/gi, "```\n$1\n```");

    // Paragraphs
    md = md.replace(/<p[^>]*>(.*?)<\/p>/gi, "$1\n\n");
    md = md.replace(/<br[^>]*>/gi, "\n");
    md = md.replace(/<div[^>]*>/gi, "");
    md = md.replace(/<\/div>/gi, "\n");

    // Remove remaining HTML tags
    md = md.replace(/<[^>]+>/g, "");

    // Decode HTML entities
    md = md.replace(/&nbsp;/g, " ");
    md = md.replace(/&amp;/g, "&");
    md = md.replace(/&lt;/g, "<");
    md = md.replace(/&gt;/g, ">");
    md = md.replace(/&quot;/g, '"');
    md = md.replace(/&#39;/g, "'");

    // Clean up multiple newlines
    md = md.replace(/\n{3,}/g, "\n\n");

    return md.trim();
  }, [htmlInput]);

  const copyResult = async () => {
    if (!markdown) return;
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const swap = () => {
    setHtmlInput(markdown);
  };

  const clear = () => {
    setHtmlInput("");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <FileText className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                HTML to Markdown
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert HTML to Markdown format
            </p>
          </div>

          {/* Converter */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>HTML Input</CardTitle>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={htmlInput}
                  onChange={(e) => setHtmlInput(e.target.value)}
                  placeholder="<h1>Hello</h1><p>World</p>"
                  className="min-h-[400px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Markdown Output</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={swap}>
                      <ArrowLeftRight className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={copyResult}>
                      {copied ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={markdown}
                  readOnly
                  className="min-h-[400px] font-mono text-sm bg-muted"
                  placeholder="Markdown will appear here..."
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
