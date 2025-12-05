"use client";

import { useState } from "react";
import { BookMarked, Copy, Check } from "lucide-react";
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

const citationStyles = ["APA", "MLA", "Chicago", "Harvard"];

export function CitationGenerator() {
  const [style, setStyle] = useState("APA");
  const [author, setAuthor] = useState("");
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [publisher, setPublisher] = useState("");
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const generateCitation = () => {
    if (!author || !title || !year) {
      return "Please fill in required fields (Author, Title, Year)";
    }

    switch (style) {
      case "APA":
        return `${author} (${year}). ${title}. ${publisher ? publisher + ". " : ""}${url ? url : ""}`;
      case "MLA":
        return `${author}. "${title}." ${publisher ? publisher + ", " : ""}${year}.${url ? " Web. " + url : ""}`;
      case "Chicago":
        return `${author}. ${title}. ${publisher ? publisher + ", " : ""}${year}.${url ? " " + url : ""}`;
      case "Harvard":
        return `${author}, ${year}. ${title}. ${publisher ? publisher + ". " : ""}${url ? "Available at: " + url : ""}`;
      default:
        return "";
    }
  };

  const citation = generateCitation();

  const copyCitation = async () => {
    if (!citation || citation.includes("Please fill")) return;
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      toast.success("Citation copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <BookMarked className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Citation Generator</h1>
            </div>
            <p className="text-muted-foreground mt-2">Generate citations in various formats</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Citation Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Citation Style</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {citationStyles.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Author *</Label>
                <Input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Author name"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Title *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Year *</Label>
                  <Input
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2024"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Publisher</Label>
                  <Input
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    placeholder="Publisher"
                    className="mt-1"
                  />
                </div>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Generated Citation ({style})</CardTitle>
                <Button variant="outline" size="sm" onClick={copyCitation} disabled={!citation || citation.includes("Please")}>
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
              <Textarea
                value={citation}
                readOnly
                className="min-h-[100px] bg-muted"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
