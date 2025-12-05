"use client";

import { useState } from "react";
import { Type, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CaseOption {
  id: string;
  name: string;
  transform: (text: string) => string;
  example: string;
}

const CASE_OPTIONS: CaseOption[] = [
  {
    id: "lowercase",
    name: "lowercase",
    transform: (text) => text.toLowerCase(),
    example: "hello world",
  },
  {
    id: "uppercase",
    name: "UPPERCASE",
    transform: (text) => text.toUpperCase(),
    example: "HELLO WORLD",
  },
  {
    id: "titlecase",
    name: "Title Case",
    transform: (text) =>
      text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase()),
    example: "Hello World",
  },
  {
    id: "sentencecase",
    name: "Sentence case",
    transform: (text) =>
      text
        .toLowerCase()
        .replace(/(^\w|[.!?]\s+\w)/g, (char) => char.toUpperCase()),
    example: "Hello world. How are you?",
  },
  {
    id: "camelcase",
    name: "camelCase",
    transform: (text) =>
      text
        .toLowerCase()
        .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase()),
    example: "helloWorld",
  },
  {
    id: "pascalcase",
    name: "PascalCase",
    transform: (text) =>
      text
        .toLowerCase()
        .replace(/(^|[^a-zA-Z0-9])(.)/g, (_, __, char) => char.toUpperCase())
        .replace(/[^a-zA-Z0-9]/g, ""),
    example: "HelloWorld",
  },
  {
    id: "snakecase",
    name: "snake_case",
    transform: (text) =>
      text
        .toLowerCase()
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_]/g, ""),
    example: "hello_world",
  },
  {
    id: "kebabcase",
    name: "kebab-case",
    transform: (text) =>
      text
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-zA-Z0-9-]/g, ""),
    example: "hello-world",
  },
  {
    id: "constantcase",
    name: "CONSTANT_CASE",
    transform: (text) =>
      text
        .toUpperCase()
        .replace(/\s+/g, "_")
        .replace(/[^A-Z0-9_]/g, ""),
    example: "HELLO_WORLD",
  },
  {
    id: "dotcase",
    name: "dot.case",
    transform: (text) =>
      text
        .toLowerCase()
        .replace(/\s+/g, ".")
        .replace(/[^a-zA-Z0-9.]/g, ""),
    example: "hello.world",
  },
  {
    id: "pathcase",
    name: "path/case",
    transform: (text) =>
      text
        .toLowerCase()
        .replace(/\s+/g, "/")
        .replace(/[^a-zA-Z0-9/]/g, ""),
    example: "hello/world",
  },
  {
    id: "alternating",
    name: "aLtErNaTiNg",
    transform: (text) =>
      text
        .split("")
        .map((char, i) =>
          i % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
        )
        .join(""),
    example: "hElLo WoRlD",
  },
  {
    id: "inverse",
    name: "InVeRsE cAsE",
    transform: (text) =>
      text
        .split("")
        .map((char) =>
          char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase()
        )
        .join(""),
    example: "hELLO wORLD",
  },
];

export function CaseConverter() {
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Input Text</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type or paste your text here..."
                rows={4}
              />
              <p className="text-sm text-muted-foreground mt-2">
                {input.length} characters
              </p>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CASE_OPTIONS.map((option) => {
              const result = input ? option.transform(input) : option.example;
              return (
                <Card key={option.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Label className="font-medium">{option.name}</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copy(result, option.id)}
                        disabled={!input}
                      >
                        {copiedId === option.id ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <div
                      className={`p-3 bg-muted rounded-lg text-sm font-mono break-all min-h-[60px] ${
                        !input ? "text-muted-foreground italic" : ""
                      }`}
                    >
                      {result}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
