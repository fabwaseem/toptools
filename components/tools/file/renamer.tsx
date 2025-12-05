"use client";

import { useState, useRef } from "react";
import { ClipboardList, Upload, Download, Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export function BulkFileRenamer() {
  const [files, setFiles] = useState<File[]>([]);
  const [pattern, setPattern] = useState("{index}");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setFiles(selectedFiles);
      toast.success(`${selectedFiles.length} file(s) selected`);
    }
  };

  const generateNewNames = () => {
    return files.map((file, index) => {
      let newName = pattern
        .replace("{index}", String(index + 1).padStart(2, "0"))
        .replace("{original}", file.name.replace(/\.[^/.]+$/, ""))
        .replace("{extension}", file.name.split(".").pop() || "");

      if (prefix) newName = prefix + newName;
      if (suffix) newName = newName + suffix;

      return { original: file.name, new: newName };
    });
  };

  const rename = async () => {
    if (files.length === 0) {
      toast.error("Please select files");
      return;
    }

    setLoading(true);
    try {
      // Note: File renaming requires File System Access API or server-side processing
      // This is a placeholder implementation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newNames = generateNewNames();
      toast.success(`Preview: ${newNames.length} files would be renamed (simulated)`);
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
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <ClipboardList className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Bulk File Renamer</h1>
            </div>
            <p className="text-muted-foreground mt-2">Rename multiple files at once with advanced patterns</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upload Files</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Select Files
                </Button>
                {files.length > 0 && (
                  <p className="text-sm text-muted-foreground mt-2">{files.length} file(s) selected</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rename Pattern</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Pattern (use {"{index}"}, {"{original}"}, {"{extension}"})</Label>
                <Input
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  placeholder="{index}"
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Prefix (optional)</Label>
                  <Input
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    placeholder="prefix_"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Suffix (optional)</Label>
                  <Input
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value)}
                    placeholder="_suffix"
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {files.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {generateNewNames().map((item, index) => (
                    <div key={index} className="p-3 rounded border">
                      <p className="text-sm text-muted-foreground line-through">{item.original}</p>
                      <p className="text-sm font-medium">{item.new}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="pt-6">
              <Button onClick={rename} disabled={loading || files.length === 0} className="w-full">
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                Rename Files
              </Button>
            </CardContent>
          </Card>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Bulk File Renaming</AlertTitle>
            <AlertDescription>
              File renaming requires the File System Access API (browser support limited) or server-side processing.
              This tool demonstrates the interface. For production use, implement server-side file renaming
              or use the File System Access API where supported.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
