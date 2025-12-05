"use client";

import { useState, useCallback } from "react";
import { Copy, Check, Type, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
const loremWords = [
  "lorem",
  "ipsum",
  "dolor",
  "sit",
  "amet",
  "consectetur",
  "adipiscing",
  "elit",
  "sed",
  "do",
  "eiusmod",
  "tempor",
  "incididunt",
  "ut",
  "labore",
  "et",
  "dolore",
  "magna",
  "aliqua",
  "enim",
  "ad",
  "minim",
  "veniam",
  "quis",
  "nostrud",
  "exercitation",
  "ullamco",
  "laboris",
  "nisi",
  "aliquip",
  "ex",
  "ea",
  "commodo",
  "consequat",
  "duis",
  "aute",
  "irure",
  "in",
  "reprehenderit",
  "voluptate",
  "velit",
  "esse",
  "cillum",
  "fugiat",
  "nulla",
  "pariatur",
  "excepteur",
  "sint",
  "occaecat",
  "cupidatat",
  "non",
  "proident",
  "sunt",
  "culpa",
  "qui",
  "officia",
  "deserunt",
  "mollit",
  "anim",
  "id",
  "est",
  "laborum",
  "perspiciatis",
  "unde",
  "omnis",
  "iste",
  "natus",
  "error",
  "voluptatem",
  "accusantium",
  "doloremque",
  "laudantium",
  "totam",
  "rem",
  "aperiam",
  "eaque",
  "ipsa",
  "quae",
  "ab",
  "illo",
  "inventore",
  "veritatis",
  "quasi",
  "architecto",
  "beatae",
  "vitae",
  "dicta",
  "explicabo",
  "nemo",
  "ipsam",
  "quia",
  "voluptas",
  "aspernatur",
  "aut",
  "odit",
  "fugit",
  "consequuntur",
  "magni",
  "dolores",
  "eos",
  "ratione",
  "sequi",
  "nesciunt",
  "neque",
  "porro",
  "quisquam",
  "nihil",
  "numquam",
  "eius",
  "modi",
  "tempora",
  "magnam",
  "quaerat",
];

type GenerateType = "paragraphs" | "sentences" | "words";

export function LoremGenerator() {
  const [generatedText, setGeneratedText] = useState("");
  const [count, setCount] = useState(3);
  const [generateType, setGenerateType] = useState<GenerateType>("paragraphs");
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [copied, setCopied] = useState(false);

  const getRandomWord = useCallback(() => {
    return loremWords[Math.floor(Math.random() * loremWords.length)];
  }, []);

  const generateWords = useCallback(
    (numWords: number): string => {
      const words: string[] = [];
      for (let i = 0; i < numWords; i++) {
        words.push(getRandomWord());
      }
      return words.join(" ");
    },
    [getRandomWord]
  );

  const generateSentence = useCallback((): string => {
    const wordCount = Math.floor(Math.random() * 10) + 5; // 5-15 words
    const sentence = generateWords(wordCount);
    return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".";
  }, [generateWords]);

  const generateParagraph = useCallback((): string => {
    const sentenceCount = Math.floor(Math.random() * 4) + 4; // 4-8 sentences
    const sentences: string[] = [];
    for (let i = 0; i < sentenceCount; i++) {
      sentences.push(generateSentence());
    }
    return sentences.join(" ");
  }, [generateSentence]);

  const generate = useCallback(() => {
    let result = "";

    switch (generateType) {
      case "paragraphs": {
        const paragraphs: string[] = [];
        for (let i = 0; i < count; i++) {
          paragraphs.push(generateParagraph());
        }
        result = paragraphs.join("\n\n");
        break;
      }
      case "sentences": {
        const sentences: string[] = [];
        for (let i = 0; i < count; i++) {
          sentences.push(generateSentence());
        }
        result = sentences.join(" ");
        break;
      }
      case "words": {
        result = generateWords(count);
        result = result.charAt(0).toUpperCase() + result.slice(1) + ".";
        break;
      }
    }

    if (startWithLorem && result) {
      result =
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. " +
        result.charAt(0).toLowerCase() +
        result.slice(1);
    }

    setGeneratedText(result);
  }, [
    count,
    generateType,
    startWithLorem,
    generateParagraph,
    generateSentence,
    generateWords,
  ]);

  const copyToClipboard = async () => {
    if (!generatedText) return;

    try {
      await navigator.clipboard.writeText(generatedText);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <div className="grid gap-8 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-lg">Settings</CardTitle>
                <CardDescription>Customize your lorem ipsum</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>Generate Type</Label>
                  <Select
                    value={generateType}
                    onValueChange={(value) =>
                      setGenerateType(value as GenerateType)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paragraphs">Paragraphs</SelectItem>
                      <SelectItem value="sentences">Sentences</SelectItem>
                      <SelectItem value="words">Words</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Number of {generateType}</Label>
                  <Input
                    type="number"
                    value={count}
                    onChange={(e) =>
                      setCount(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    min={1}
                    max={generateType === "words" ? 1000 : 100}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Start with "Lorem ipsum..."</Label>
                  <Switch
                    checked={startWithLorem}
                    onCheckedChange={setStartWithLorem}
                  />
                </div>

                <Button onClick={generate} className="w-full">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Generate
                </Button>
              </CardContent>
            </Card>

            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Generated Text</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyToClipboard}
                      disabled={!generatedText}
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
                    value={generatedText}
                    readOnly
                    placeholder="Click 'Generate' to create lorem ipsum text..."
                    className="min-h-[400px] resize-none"
                  />
                  {generatedText && (
                    <div className="mt-3 flex gap-4 text-sm text-muted-foreground">
                      <span>{generatedText.length} characters</span>
                      <span>
                        {generatedText.split(/\s+/).filter(Boolean).length}{" "}
                        words
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
