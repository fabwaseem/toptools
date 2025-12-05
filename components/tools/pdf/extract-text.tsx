"use client";

import { useState, useRef } from "react";
import { FileSearch, Upload, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export function PdfExtractText() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".pdf")) {
      toast.error("Please select a PDF file");
      return;
    }

    setPdfFile(file);
    setExtractedText("");
  };

  const extractText = async () => {
    if (!pdfFile) {
      toast.error("Upload a PDF first");
      return;
    }

    setIsExtracting(true);
    setExtractedText("");

    try {
      // Dynamically import pdfjs-dist only on client side
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      const allText: string[] = [];

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ");
        allText.push(`--- Page ${pageNum} ---\n${pageText}\n`);
      }

      setExtractedText(allText.join("\n"));
      toast.success(`Extracted text from ${numPages} page(s)`);
    } catch (error) {
      toast.error("Failed to extract text from PDF");
    } finally {
      setIsExtracting(false);
    }
  };

  const copy = async () => {
    if (!extractedText) return;
    await navigator.clipboard.writeText(extractedText);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setPdfFile(null);
    setExtractedText("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Upload */}
          <Card>
            <CardContent className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!pdfFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Upload a PDF</p>
                  <p className="text-sm text-muted-foreground">
                    Extract all text content
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{pdfFile.name}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button
                    onClick={extractText}
                    className="w-full"
                    disabled={isExtracting}
                  >
                    {isExtracting ? "Extracting..." : "Extract Text"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Extracted Text */}
          {extractedText && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Label>Extracted Text</Label>
                  <Button variant="ghost" size="sm" onClick={copy}>
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <div className="p-4 bg-muted rounded-lg max-h-[500px] overflow-y-auto">
                  <pre className="text-sm whitespace-pre-wrap font-mono">
                    {extractedText}
                  </pre>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {extractedText.length} characters
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
