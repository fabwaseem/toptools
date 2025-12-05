"use client";

import { useState } from "react";
import { Text, Copy, Check, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const LOREM_WORDS = [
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
];

function generateSentence(minWords = 5, maxWords = 15): string {
  const length =
    Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;
  const words: string[] = [];

  for (let i = 0; i < length; i++) {
    const word = LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
    words.push(i === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word);
  }

  return words.join(" ") + ".";
}

function generateParagraph(minSentences = 3, maxSentences = 7): string {
  const count =
    Math.floor(Math.random() * (maxSentences - minSentences + 1)) +
    minSentences;
  const sentences: string[] = [];

  for (let i = 0; i < count; i++) {
    sentences.push(generateSentence());
  }

  return sentences.join(" ");
}

export function LoremIpsum() {
  const [output, setOutput] = useState("");
  const [count, setCount] = useState(3);
  const [type, setType] = useState<"paragraphs" | "sentences" | "words">(
    "paragraphs"
  );
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    let result = "";

    switch (type) {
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
        const words: string[] = [];
        for (let i = 0; i < count; i++) {
          words.push(
            LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]
          );
        }
        result = words.join(" ");
        // Capitalize first word
        result = result.charAt(0).toUpperCase() + result.slice(1);
        break;
      }
    }

    if (startWithLorem && result.length > 0) {
      result =
        "Lorem ipsum dolor sit amet" +
        (type === "words" ? " " : ", ") +
        result.slice(result.indexOf(" ") + 1);
    }

    setOutput(result);
    toast.success(`Generated ${count} ${type}`);
  };

  const copyOutput = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate initial content
  useState(() => {
    generate();
  });

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-6 items-center">
                <div className="flex items-center gap-2">
                  <Label htmlFor="count">Generate:</Label>
                  <Input
                    id="count"
                    type="number"
                    min={1}
                    max={100}
                    value={count}
                    onChange={(e) =>
                      setCount(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="w-20"
                  />
                </div>
                <Select
                  value={type}
                  onValueChange={(v) => setType(v as typeof type)}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paragraphs">Paragraphs</SelectItem>
                    <SelectItem value="sentences">Sentences</SelectItem>
                    <SelectItem value="words">Words</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2">
                  <Switch
                    id="lorem"
                    checked={startWithLorem}
                    onCheckedChange={setStartWithLorem}
                  />
                  <Label htmlFor="lorem" className="font-normal cursor-pointer">
                    Start with "Lorem ipsum"
                  </Label>
                </div>
                <Button onClick={generate} className="ml-auto">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Generate
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Output */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Label>Generated Text</Label>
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
                className="min-h-[350px] bg-muted/50"
                placeholder="Generated text will appear here..."
              />
              {output && (
                <div className="mt-4 flex gap-4 text-sm text-muted-foreground">
                  <span>{output.split(/\s+/).length} words</span>
                  <span>{output.length} characters</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
