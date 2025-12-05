"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Download, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type NoiseType = "random" | "perlin" | "gradient";

export function NoiseGenerator() {
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(512);
  const [noiseType, setNoiseType] = useState<NoiseType>("random");
  const [opacity, setOpacity] = useState(100);
  const [scale, setScale] = useState(1);
  const [colored, setColored] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateNoise = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;

        let value: number;

        switch (noiseType) {
          case "random":
            value = Math.random() * 255;
            break;
          case "perlin":
            // Simplified perlin-like noise
            const freq = scale * 0.01;
            value =
              (Math.sin(x * freq) + Math.sin(y * freq) + Math.random() * 0.5) *
                127 +
              127;
            break;
          case "gradient":
            value = ((x + y) / (width + height)) * 255 + Math.random() * 50;
            break;
          default:
            value = Math.random() * 255;
        }

        if (colored) {
          data[i] = Math.random() * 255; // R
          data[i + 1] = Math.random() * 255; // G
          data[i + 2] = Math.random() * 255; // B
        } else {
          data[i] = value; // R
          data[i + 1] = value; // G
          data[i + 2] = value; // B
        }
        data[i + 3] = (opacity / 100) * 255; // A
      }
    }

    ctx.putImageData(imageData, 0, 0);
  };

  useEffect(() => {
    generateNoise();
  }, [width, height, noiseType, opacity, scale, colored]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `noise-${noiseType}-${width}x${height}.png`;
    a.click();
    toast.success("Downloaded");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Controls */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="grid gap-4 grid-cols-2">
                  <div>
                    <Label htmlFor="width">Width (px)</Label>
                    <Input
                      id="width"
                      type="number"
                      value={width}
                      onChange={(e) =>
                        setWidth(
                          Math.min(2048, parseInt(e.target.value) || 512)
                        )
                      }
                      min={64}
                      max={2048}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="height">Height (px)</Label>
                    <Input
                      id="height"
                      type="number"
                      value={height}
                      onChange={(e) =>
                        setHeight(
                          Math.min(2048, parseInt(e.target.value) || 512)
                        )
                      }
                      min={64}
                      max={2048}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label>Noise Type</Label>
                  <Select
                    value={noiseType}
                    onValueChange={(v) => setNoiseType(v as NoiseType)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="random">Random</SelectItem>
                      <SelectItem value="perlin">Perlin-like</SelectItem>
                      <SelectItem value="gradient">Gradient</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Opacity: {opacity}%</Label>
                  <Slider
                    value={[opacity]}
                    onValueChange={([v]) => setOpacity(v)}
                    min={10}
                    max={100}
                    step={5}
                    className="mt-2"
                  />
                </div>

                {noiseType === "perlin" && (
                  <div>
                    <Label>Scale: {scale}</Label>
                    <Slider
                      value={[scale]}
                      onValueChange={([v]) => setScale(v)}
                      min={0.5}
                      max={10}
                      step={0.5}
                      className="mt-2"
                    />
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <Button onClick={() => generateNoise()} variant="outline">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Regenerate
                  </Button>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={colored}
                      onChange={(e) => setColored(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Colored</span>
                  </label>
                </div>

                <Button onClick={download} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Download PNG
                </Button>
              </CardContent>
            </Card>

            {/* Preview */}
            <Card>
              <CardContent className="p-6">
                <Label className="block mb-2">Preview</Label>
                <div className="border rounded-lg overflow-hidden bg-[url('/grid.svg')]">
                  <canvas
                    ref={canvasRef}
                    className="w-full h-auto"
                    style={{ imageRendering: "pixelated" }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
