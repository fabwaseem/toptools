"use client";

import { useState } from "react";
import { Link, Copy, Check, Trash2, ArrowRightLeft } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function URLEncoder() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processText = () => {
    if (!input) return "";
    setError(null);

    try {
      if (mode === "encode") {
        return encodeURIComponent(input);
      } else {
        return decodeURIComponent(input);
      }
    } catch (e: any) {
      setError(e.message || "Failed to process text");
      return "";
    }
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
    setError(null);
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
                    {mode === "encode" ? "Plain Text" : "Encoded Text"}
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
                      ? "Enter text to encode..."
                      : "Enter URL-encoded text..."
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
                    {mode === "encode" ? "Encoded Text" : "Decoded Text"}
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
                {error ? (
                  <div className="min-h-[300px] p-4 rounded-md border-2 border-destructive/50 bg-destructive/10 text-destructive text-sm">
                    Error: {error}
                  </div>
                ) : (
                  <Textarea
                    value={result}
                    readOnly
                    className="min-h-[300px] font-mono text-sm bg-muted/50"
                    placeholder="Result will appear here..."
                  />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Reference */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">URL Encoding Reference</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-lg">%20</p>
                  <p className="text-sm text-muted-foreground">Space</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-lg">%2F</p>
                  <p className="text-sm text-muted-foreground">/</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-lg">%3F</p>
                  <p className="text-sm text-muted-foreground">?</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-lg">%26</p>
                  <p className="text-sm text-muted-foreground">&</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-lg">%3D</p>
                  <p className="text-sm text-muted-foreground">=</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-lg">%23</p>
                  <p className="text-sm text-muted-foreground">#</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-lg">%40</p>
                  <p className="text-sm text-muted-foreground">@</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="font-mono text-lg">%2B</p>
                  <p className="text-sm text-muted-foreground">+</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
