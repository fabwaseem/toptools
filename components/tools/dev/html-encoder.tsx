"use client";

import { useState } from "react";
import { FileCode2, Copy, Check, Trash2, ArrowRightLeft } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function HTMLEncoder() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);

  const encodeHTML = (str: string): string => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
      "/": "&#x2F;",
      "`": "&#x60;",
      "=": "&#x3D;",
    };
    return str.replace(/[&<>"'`=/]/g, (char) => entities[char]);
  };

  const decodeHTML = (str: string): string => {
    const entities: Record<string, string> = {
      "&amp;": "&",
      "&lt;": "<",
      "&gt;": ">",
      "&quot;": '"',
      "&#39;": "'",
      "&#x27;": "'",
      "&#x2F;": "/",
      "&#x60;": "`",
      "&#x3D;": "=",
      "&nbsp;": " ",
      "&copy;": "©",
      "&reg;": "®",
      "&trade;": "™",
      "&euro;": "€",
      "&pound;": "£",
      "&yen;": "¥",
    };

    // Handle named entities
    let result = str;
    for (const [entity, char] of Object.entries(entities)) {
      result = result.replace(new RegExp(entity, "g"), char);
    }

    // Handle numeric entities
    result = result.replace(/&#(\d+);/g, (_, num) =>
      String.fromCharCode(parseInt(num, 10))
    );
    result = result.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );

    return result;
  };

  const processText = () => {
    if (!input) return "";
    return mode === "encode" ? encodeHTML(input) : decodeHTML(input);
  };

  const result = processText();

  const copyResult = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const swapTexts = () => {
    if (result) {
      setInput(result);
      setMode(mode === "encode" ? "decode" : "encode");
    }
  };

  const clear = () => {
    setInput("");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Mode Tabs */}
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as "encode" | "decode")}
          >
            <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto">
              <TabsTrigger value="encode">Encode</TabsTrigger>
              <TabsTrigger value="decode">Decode</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Input */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>
                    {mode === "encode" ? "Plain Text / HTML" : "Encoded HTML"}
                  </Label>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                </div>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    mode === "encode"
                      ? '<div class="test">Hello & World</div>'
                      : "&lt;div class=&quot;test&quot;&gt;Hello &amp; World&lt;/div&gt;"
                  }
                  className="min-h-[300px] font-mono text-sm"
                />
              </CardContent>
            </Card>

            {/* Output */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>
                    {mode === "encode" ? "Encoded HTML" : "Decoded Text"}
                  </Label>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={swapTexts}>
                      <ArrowRightLeft className="h-4 w-4 mr-1" />
                      Swap
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyResult}
                      disabled={!result}
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 mr-1 text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={result}
                  readOnly
                  className="min-h-[300px] font-mono text-sm bg-muted/50"
                  placeholder="Result will appear here..."
                />
              </CardContent>
            </Card>
          </div>

          {/* Reference */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Common HTML Entities</h3>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { char: "<", entity: "&lt;" },
                  { char: ">", entity: "&gt;" },
                  { char: "&", entity: "&amp;" },
                  { char: '"', entity: "&quot;" },
                  { char: "'", entity: "&#39;" },
                  { char: " ", entity: "&nbsp;" },
                  { char: "©", entity: "&copy;" },
                  { char: "®", entity: "&reg;" },
                ].map((item) => (
                  <div
                    key={item.entity}
                    className="flex items-center justify-between p-2 rounded bg-muted/50 text-sm"
                  >
                    <span className="font-mono">{item.char || "(space)"}</span>
                    <span className="font-mono text-muted-foreground">
                      {item.entity}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
