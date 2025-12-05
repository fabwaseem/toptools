"use client";

import { useState, useCallback } from "react";
import { Copy, Check, Type, ArrowDownUp, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CaseSensitive } from "lucide-react";

const caseOptions = [
  { id: "lower", name: "lowercase", description: "all lowercase letters" },
  { id: "upper", name: "UPPERCASE", description: "ALL UPPERCASE LETTERS" },
  {
    id: "title",
    name: "Title Case",
    description: "First Letter Of Each Word Capitalized",
  },
  {
    id: "sentence",
    name: "Sentence case",
    description: "First letter of each sentence capitalized",
  },
  {
    id: "camel",
    name: "camelCase",
    description: "firstWordLowercaseRestCapitalized",
  },
  {
    id: "pascal",
    name: "PascalCase",
    description: "AllWordsCapitalizedNoSpaces",
  },
  {
    id: "snake",
    name: "snake_case",
    description: "words_separated_by_underscores",
  },
  {
    id: "kebab",
    name: "kebab-case",
    description: "words-separated-by-hyphens",
  },
  {
    id: "constant",
    name: "CONSTANT_CASE",
    description: "UPPERCASE_WITH_UNDERSCORES",
  },
  { id: "dot", name: "dot.case", description: "words.separated.by.dots" },
  { id: "toggle", name: "tOGGLE cASE", description: "iNVERTS tHE cASE" },
  { id: "alternating", name: "AlTeRnAtInG", description: "aLtErNaTiNg CaSe" },
];

export function CaseConverter() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [selectedCase, setSelectedCase] = useState("lower");
  const [copied, setCopied] = useState(false);

  const convertCase = useCallback((text: string, caseType: string): string => {
    if (!text) return "";

    switch (caseType) {
      case "lower":
        return text.toLowerCase();
      case "upper":
        return text.toUpperCase();
      case "title":
        return text
          .toLowerCase()
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
      case "sentence":
        return text
          .toLowerCase()
          .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
      case "camel":
        return text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
      case "pascal":
        return text
          .toLowerCase()
          .replace(/(^|[^a-zA-Z0-9]+)(.)/g, (_, __, chr) => chr.toUpperCase());
      case "snake":
        return text
          .toLowerCase()
          .replace(/\s+/g, "_")
          .replace(/[^a-zA-Z0-9_]/g, "");
      case "kebab":
        return text
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-zA-Z0-9-]/g, "");
      case "constant":
        return text
          .toUpperCase()
          .replace(/\s+/g, "_")
          .replace(/[^A-Z0-9_]/g, "");
      case "dot":
        return text
          .toLowerCase()
          .replace(/\s+/g, ".")
          .replace(/[^a-zA-Z0-9.]/g, "");
      case "toggle":
        return text
          .split("")
          .map((char) =>
            char === char.toUpperCase()
              ? char.toLowerCase()
              : char.toUpperCase()
          )
          .join("");
      case "alternating":
        return text
          .split("")
          .map((char, i) =>
            i % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
          )
          .join("");
      default:
        return text;
    }
  }, []);

  const handleConvert = useCallback(
    (caseType: string) => {
      setSelectedCase(caseType);
      setOutputText(convertCase(inputText, caseType));
    },
    [inputText, convertCase]
  );

  const handleInputChange = (text: string) => {
    setInputText(text);
    setOutputText(convertCase(text, selectedCase));
  };

  const copyToClipboard = async () => {
    if (!outputText) return;

    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const swapText = () => {
    setInputText(outputText);
    setOutputText(convertCase(outputText, selectedCase));
  };

  const clearAll = () => {
    setInputText("");
    setOutputText("");
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <div className="grid gap-8 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-lg">Case Options</CardTitle>
                <CardDescription>Select a case format</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {caseOptions.map((option) => (
                    <Button
                      key={option.id}
                      variant={selectedCase === option.id ? "default" : "ghost"}
                      className="w-full justify-start text-left h-auto py-2"
                      onClick={() => handleConvert(option.id)}
                    >
                      <div>
                        <div className="font-medium">{option.name}</div>
                        <div className="text-xs text-muted-foreground font-normal">
                          {option.description}
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Input Text</CardTitle>
                    <Button variant="ghost" size="sm" onClick={clearAll}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Type or paste your text here..."
                    value={inputText}
                    onChange={(e) => handleInputChange(e.target.value)}
                    className="min-h-[150px] resize-none"
                  />
                  <div className="mt-2 text-xs text-muted-foreground">
                    {inputText.length} characters
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-center">
                <Button variant="outline" size="icon" onClick={swapText}>
                  <ArrowDownUp className="h-4 w-4" />
                </Button>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Output (
                      {caseOptions.find((c) => c.id === selectedCase)?.name})
                    </CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyToClipboard}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 mr-1" />
                      ) : (
                        <Copy className="h-4 w-4 mr-1" />
                      )}
                      {copied ? "Copied!" : "Copy"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={outputText}
                    readOnly
                    className="min-h-[150px] resize-none bg-muted"
                  />
                  <div className="mt-2 text-xs text-muted-foreground">
                    {outputText.length} characters
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
