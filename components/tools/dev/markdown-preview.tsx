"use client";

import { useState, useMemo } from "react";
import { FileText, Copy, Check, Trash2, Eye, Edit, Download } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Simple markdown parser
function parseMarkdown(md: string): string {
  let html = md;

  // Code blocks (must come before inline code)
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre class="bg-muted p-4 rounded-lg overflow-x-auto my-4"><code class="language-${lang}">${escapeHtml(code.trim())}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm">$1</code>');

  // Headers
  html = html.replace(/^#{6}\s+(.+)$/gm, '<h6 class="text-sm font-semibold mt-4 mb-2">$1</h6>');
  html = html.replace(/^#{5}\s+(.+)$/gm, '<h5 class="text-base font-semibold mt-4 mb-2">$1</h5>');
  html = html.replace(/^#{4}\s+(.+)$/gm, '<h4 class="text-lg font-semibold mt-4 mb-2">$1</h4>');
  html = html.replace(/^#{3}\s+(.+)$/gm, '<h3 class="text-xl font-semibold mt-6 mb-3">$1</h3>');
  html = html.replace(/^#{2}\s+(.+)$/gm, '<h2 class="text-2xl font-bold mt-6 mb-3">$1</h2>');
  html = html.replace(/^#{1}\s+(.+)$/gm, '<h1 class="text-3xl font-bold mt-6 mb-4">$1</h1>');

  // Bold and italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/___(.+?)___/g, '<strong><em>$1</em></strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
  html = html.replace(/_(.+?)_/g, '<em>$1</em>');

  // Strikethrough
  html = html.replace(/~~(.+?)~~/g, '<del>$1</del>');

  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary underline" target="_blank" rel="noopener">$1</a>');

  // Images
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="max-w-full h-auto rounded-lg my-4" />');

  // Blockquotes
  html = html.replace(/^>\s+(.+)$/gm, '<blockquote class="border-l-4 border-primary pl-4 italic my-4">$1</blockquote>');

  // Horizontal rules
  html = html.replace(/^(-{3,}|\*{3,}|_{3,})$/gm, '<hr class="my-6 border-t" />');

  // Unordered lists
  html = html.replace(/^[\*\-]\s+(.+)$/gm, '<li class="ml-4">$1</li>');
  html = html.replace(/(<li class="ml-4">.*<\/li>\n?)+/g, '<ul class="list-disc list-inside my-4">$&</ul>');

  // Ordered lists
  html = html.replace(/^\d+\.\s+(.+)$/gm, '<li class="ml-4">$1</li>');

  // Paragraphs (wrap remaining text)
  html = html.replace(/^(?!<[a-z]|$)(.+)$/gm, '<p class="my-2">$1</p>');

  // Clean up extra line breaks
  html = html.replace(/\n{2,}/g, '\n');

  return html;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const SAMPLE_MARKDOWN = `# Markdown Preview

## Introduction

This is a **bold** text and this is *italic*. You can also use ***bold and italic*** together.

### Code Examples

Inline \`code\` looks like this.

\`\`\`javascript
function hello(name) {
  console.log(\`Hello, \${name}!\`);
}
\`\`\`

## Lists

### Unordered List
- First item
- Second item
- Third item

### Ordered List
1. First step
2. Second step
3. Third step

## Links and Images

[Visit Example](https://example.com)

## Blockquotes

> This is a blockquote. It's great for highlighting important information.

## Horizontal Rule

---

That's it! Enjoy writing in Markdown.`;

export function MarkdownPreview() {
  const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN);
  const [activeTab, setActiveTab] = useState("split");
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => parseMarkdown(markdown), [markdown]);

  const copyMarkdown = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    toast.success("Markdown copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const copyHtml = async () => {
    await navigator.clipboard.writeText(html);
    toast.success("HTML copied");
  };

  const downloadMarkdown = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "document.md";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded");
  };

  const clear = () => {
    setMarkdown("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList>
                    <TabsTrigger value="split" className="gap-2">
                      <Edit className="h-4 w-4" />
                      Split
                    </TabsTrigger>
                    <TabsTrigger value="edit" className="gap-2">
                      <Edit className="h-4 w-4" />
                      Edit
                    </TabsTrigger>
                    <TabsTrigger value="preview" className="gap-2">
                      <Eye className="h-4 w-4" />
                      Preview
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={copyMarkdown}>
                    {copied ? (
                      <Check className="h-4 w-4 mr-1 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4 mr-1" />
                    )}
                    Copy MD
                  </Button>
                  <Button variant="outline" size="sm" onClick={copyHtml}>
                    Copy HTML
                  </Button>
                  <Button variant="outline" size="sm" onClick={downloadMarkdown}>
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Editor/Preview */}
          {activeTab === "split" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardContent className="p-4">
                  <Label className="mb-2 block">Markdown</Label>
                  <Textarea
                    value={markdown}
                    onChange={(e) => setMarkdown(e.target.value)}
                    placeholder="Write your markdown here..."
                    className="min-h-[500px] font-mono text-sm resize-none"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <Label className="mb-2 block">Preview</Label>
                  <div
                    className="min-h-[500px] p-4 border rounded-lg overflow-auto prose prose-sm dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "edit" && (
            <Card>
              <CardContent className="p-4">
                <Label className="mb-2 block">Markdown</Label>
                <Textarea
                  value={markdown}
                  onChange={(e) => setMarkdown(e.target.value)}
                  placeholder="Write your markdown here..."
                  className="min-h-[600px] font-mono text-sm resize-none"
                />
              </CardContent>
            </Card>
          )}

          {activeTab === "preview" && (
            <Card>
              <CardContent className="p-4">
                <Label className="mb-2 block">Preview</Label>
                <div
                  className="min-h-[600px] p-6 border rounded-lg overflow-auto prose dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </CardContent>
            </Card>
          )}

          {/* Cheat Sheet */}
          <Card>
            <CardContent className="p-6">
              <Label className="mb-4 block">Quick Reference</Label>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                <div>
                  <p className="font-medium mb-1">Headers</p>
                  <code className="text-muted-foreground"># H1</code><br />
                  <code className="text-muted-foreground">## H2</code>
                </div>
                <div>
                  <p className="font-medium mb-1">Emphasis</p>
                  <code className="text-muted-foreground">**bold**</code><br />
                  <code className="text-muted-foreground">*italic*</code>
                </div>
                <div>
                  <p className="font-medium mb-1">Links</p>
                  <code className="text-muted-foreground">[text](url)</code>
                </div>
                <div>
                  <p className="font-medium mb-1">Code</p>
                  <code className="text-muted-foreground">`inline`</code><br />
                  <code className="text-muted-foreground">```block```</code>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

