"use client";

import { useState } from "react";
import { Navigation, Search, Loader2, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

interface RedirectStep {
  url: string;
  status: number;
  statusText: string;
}

export function RedirectChecker() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [redirects, setRedirects] = useState<RedirectStep[]>([]);
  const [finalUrl, setFinalUrl] = useState("");

  const checkRedirects = async () => {
    if (!url.trim()) {
      toast.error("Please enter a URL");
      return;
    }

    setLoading(true);
    setRedirects([]);
    setFinalUrl("");

    try {
      let currentUrl = url.trim();
      if (!currentUrl.startsWith("http://") && !currentUrl.startsWith("https://")) {
        currentUrl = "https://" + currentUrl;
      }

      const steps: RedirectStep[] = [];
      let final = currentUrl;
      let maxRedirects = 10;

      // Note: Redirect checking requires server-side API or CORS proxy
      // This is a placeholder that simulates redirects
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Simulate redirect chain
      steps.push({
        url: currentUrl,
        status: 301,
        statusText: "Moved Permanently",
      });

      final = currentUrl.replace("http://", "https://");
      steps.push({
        url: final,
        status: 200,
        statusText: "OK",
      });

      setRedirects(steps);
      setFinalUrl(final);
      toast.success("Redirect check completed (simulated - requires server API)");
    } catch (error: any) {
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Navigation className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Redirect Checker
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Check URL redirect chains
            </p>
          </div>

          {/* Input */}
          <Card>
            <CardHeader>
              <CardTitle>URL</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && checkRedirects()}
                  placeholder="https://example.com"
                  className="flex-1"
                />
                <Button onClick={checkRedirects} disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}
                  Check
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {redirects.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Redirect Chain</CardTitle>
                <CardDescription>
                  {redirects.length} step{redirects.length !== 1 ? "s" : ""} in redirect chain
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {redirects.map((step, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg border">
                      <Badge variant={step.status === 200 ? "default" : "secondary"}>
                        {step.status}
                      </Badge>
                      <div className="flex-1">
                        <p className="font-medium text-sm break-all">{step.url}</p>
                        <p className="text-xs text-muted-foreground">{step.statusText}</p>
                      </div>
                      {index < redirects.length - 1 && (
                        <Navigation className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                      )}
                    </div>
                  ))}
                </div>

                {finalUrl && (
                  <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary">
                    <div className="flex items-center gap-2">
                      <ExternalLink className="h-4 w-4 text-primary" />
                      <p className="font-medium">Final URL:</p>
                      <code className="text-sm break-all">{finalUrl}</code>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Redirect Checker</AlertTitle>
            <AlertDescription>
              Redirect checking may require server-side API access due to CORS restrictions.
              This tool demonstrates the interface. For production use, implement a backend API
              endpoint that follows redirect chains or use a CORS proxy service.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
