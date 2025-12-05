"use client";

import { useState, useRef, useEffect } from "react";
import { BarChart3, Copy, Download, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import JsBarcode from "jsbarcode";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";

type BarcodeFormat =
  | "CODE128"
  | "CODE39"
  | "EAN13"
  | "EAN8"
  | "UPC"
  | "ITF14"
  | "MSI"
  | "pharmacode";

const FORMATS = [
  { value: "CODE128", label: "Code 128", desc: "Any characters" },
  { value: "CODE39", label: "Code 39", desc: "A-Z, 0-9, special" },
  { value: "EAN13", label: "EAN-13", desc: "13 digits" },
  { value: "EAN8", label: "EAN-8", desc: "8 digits" },
  { value: "UPC", label: "UPC-A", desc: "12 digits" },
  { value: "ITF14", label: "ITF-14", desc: "14 digits" },
  { value: "MSI", label: "MSI", desc: "Digits only" },
  { value: "pharmacode", label: "Pharmacode", desc: "3-131070" },
];

export function Barcode() {
  const [value, setValue] = useState("1234567890");
  const [format, setFormat] = useState<BarcodeFormat>("CODE128");
  const [displayValue, setDisplayValue] = useState(true);
  const [width, setWidth] = useState(2);
  const [height, setHeight] = useState(100);
  const [background, setBackground] = useState("#ffffff");
  const [lineColor, setLineColor] = useState("#000000");
  const [error, setError] = useState("");

  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    generateBarcode();
  }, [value, format, displayValue, width, height, background, lineColor]);

  const generateBarcode = () => {
    if (!svgRef.current || !value) return;

    try {
      JsBarcode(svgRef.current, value, {
        format,
        displayValue,
        width,
        height,
        background,
        lineColor,
        margin: 10,
        fontSize: 16,
        textMargin: 4,
      });
      setError("");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Invalid barcode value";
      setError(message);
    }
  };

  const downloadSVG = () => {
    if (!svgRef.current || error) return;

    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `barcode-${value}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded SVG");
  };

  const downloadPNG = () => {
    if (!svgRef.current || error) return;

    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `barcode-${value}.png`;
      a.click();
      toast.success("Downloaded PNG");
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const copyToClipboard = async () => {
    if (!svgRef.current || error) return;

    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    await navigator.clipboard.writeText(svgData);
    toast.success("SVG copied to clipboard");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="value">Value</Label>
                  <Input
                    id="value"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="Enter barcode value"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label>Format</Label>
                  <Select
                    value={format}
                    onValueChange={(v) => setFormat(v as BarcodeFormat)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FORMATS.map((f) => (
                        <SelectItem key={f.value} value={f.value}>
                          <div>
                            <span>{f.label}</span>
                            <span className="text-xs text-muted-foreground ml-2">
                              ({f.desc})
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="displayValue"
                    checked={displayValue}
                    onCheckedChange={setDisplayValue}
                  />
                  <Label htmlFor="displayValue">Show text</Label>
                </div>

                <div>
                  <Label>Bar Width: {width}px</Label>
                  <Slider
                    value={[width]}
                    onValueChange={([v]) => setWidth(v)}
                    min={1}
                    max={4}
                    step={0.5}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Height: {height}px</Label>
                  <Slider
                    value={[height]}
                    onValueChange={([v]) => setHeight(v)}
                    min={50}
                    max={200}
                    step={10}
                    className="mt-2"
                  />
                </div>

                <div className="grid gap-4 grid-cols-2">
                  <div>
                    <Label htmlFor="bg">Background</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        type="color"
                        id="bg"
                        value={background}
                        onChange={(e) => setBackground(e.target.value)}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={background}
                        onChange={(e) => setBackground(e.target.value)}
                        className="flex-1 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="line">Line Color</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        type="color"
                        id="line"
                        value={lineColor}
                        onChange={(e) => setLineColor(e.target.value)}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={lineColor}
                        onChange={(e) => setLineColor(e.target.value)}
                        className="flex-1 font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Preview */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center p-4 bg-muted rounded-lg min-h-[200px]">
                  {error ? (
                    <p className="text-destructive text-sm text-center">
                      {error}
                    </p>
                  ) : (
                    <svg ref={svgRef} />
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  <Button onClick={downloadPNG} disabled={!!error}>
                    <Download className="h-4 w-4 mr-2" />
                    PNG
                  </Button>
                  <Button
                    variant="outline"
                    onClick={downloadSVG}
                    disabled={!!error}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    SVG
                  </Button>
                  <Button
                    variant="outline"
                    onClick={copyToClipboard}
                    disabled={!!error}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy SVG
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Format Info */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Format Guide</p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {FORMATS.map((f) => (
                  <div key={f.value} className="p-2 bg-muted rounded">
                    <p className="font-medium text-foreground">{f.label}</p>
                    <p className="text-xs">{f.desc}</p>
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
