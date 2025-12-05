"use client";

import { useState } from "react";
import { Combine, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function CSVMerger() {
  const [csv1, setCsv1] = useState("");
  const [csv2, setCsv2] = useState("");
  const [merged, setMerged] = useState("");
  const [copied, setCopied] = useState(false);

  const merge = () => {
    if (!csv1.trim() || !csv2.trim()) {
      toast.error("Please enter both CSV data");
      return;
    }

    const lines1 = csv1.trim().split("\n");
    const lines2 = csv2.trim().split("\n");

    const header1 = lines1[0];
    const header2 = lines2[0];

    if (header1 !== header2) {
      toast.error("CSV headers must match");
      return;
    }

    const data1 = lines1.slice(1);
    const data2 = lines2.slice(1);
    const mergedData = [header1, ...data1, ...data2].join("\n");

    setMerged(mergedData);
    toast.success("CSV files merged");
  };

  const copyMerged = async () => {
    if (!merged) return;
    try {
      await navigator.clipboard.writeText(merged);
      setCopied(true);
      toast.success("Merged CSV copied");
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
              <Combine className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">CSV Merger</h1>
            </div>
            <p className="text-muted-foreground mt-2">Merge multiple CSV files into one</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>CSV 1</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={csv1}
                  onChange={(e) => setCsv1(e.target.value)}
                  placeholder="name,age\nJohn,30"
                  className="min-h-[200px] font-mono"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>CSV 2</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={csv2}
                  onChange={(e) => setCsv2(e.target.value)}
                  placeholder="name,age\nJane,25"
                  className="min-h-[200px] font-mono"
                />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Button onClick={merge} className="w-full">
                <Combine className="h-4 w-4 mr-2" />
                Merge CSV Files
              </Button>
            </CardContent>
          </Card>

          {merged && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Merged CSV</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyMerged}>
                    {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={merged}
                  readOnly
                  className="min-h-[200px] font-mono bg-muted"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
