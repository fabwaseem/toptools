"use client";

import { useState, useCallback, useRef } from "react";
import {
  Upload,
  Download,
  Trash2,
  FileText,
  Loader2,
  Lock,
  Eye,
  EyeOff,
  Shield,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn } from "@/lib/utils";
import { apiEndpoints } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
export function ProtectPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [userPassword, setUserPassword] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
  const [useOwnerPassword, setUseOwnerPassword] = useState(false);
  const [isProtecting, setIsProtecting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (selectedFile: File) => {
    if (selectedFile.type !== "application/pdf") {
      toast.error("Please select a valid PDF file");
      return;
    }

    setFile(selectedFile);
    toast.success("PDF loaded successfully");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) handleFile(droppedFile);
    },
    [handleFile]
  );

  const protectPdf = useCallback(async () => {
    if (!file) return;

    if (!userPassword) {
      toast.error("Please enter a password");
      return;
    }

    if (userPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (userPassword.length < 4) {
      toast.error("Password must be at least 4 characters");
      return;
    }

    setIsProtecting(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userPassword", userPassword);
      formData.append("ownerPassword", useOwnerPassword ? ownerPassword : userPassword);
      formData.append("allowPrinting", String(allowPrinting));
      formData.append("allowCopying", String(allowCopying));
      formData.append("allowModifying", String(allowModifying));

      const response = await fetch(apiEndpoints.pdf.protect, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to protect PDF");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = file.name.replace(".pdf", "-protected.pdf");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("PDF protected successfully!");
    } catch (error) {
      console.error("Protection error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to protect PDF");
    } finally {
      setIsProtecting(false);
    }
  }, [file, userPassword, confirmPassword, ownerPassword, useOwnerPassword, allowPrinting, allowCopying, allowModifying]);

  const clearFile = useCallback(() => {
    setFile(null);
    setUserPassword("");
    setOwnerPassword("");
    setConfirmPassword("");
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl space-y-6">
            {!file ? (
              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-500 shadow-lg">
                    <Upload className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-medium">Drop a PDF here or click to upload</p>
                    <p className="mt-1 text-sm text-muted-foreground">PDF files only</p>
                  </div>
                </div>
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                        <FileText className="h-6 w-6 text-red-600 dark:text-red-400" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{file.name}</CardTitle>
                        <CardDescription>{formatBytes(file.size)}</CardDescription>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={clearFile}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>User Password (required to open)</Label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        value={userPassword}
                        onChange={(e) => setUserPassword(e.target.value)}
                        placeholder="Enter password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Confirm Password</Label>
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                    />
                    {confirmPassword && userPassword !== confirmPassword && (
                      <p className="text-xs text-destructive">Passwords do not match</p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="useOwnerPassword"
                        checked={useOwnerPassword}
                        onCheckedChange={(checked) => setUseOwnerPassword(checked as boolean)}
                      />
                      <label htmlFor="useOwnerPassword" className="text-sm">
                        Set separate owner password
                      </label>
                    </div>

                    {useOwnerPassword && (
                      <div className="pl-6 space-y-2">
                        <Label>Owner Password (for full access)</Label>
                        <Input
                          type={showPassword ? "text" : "password"}
                          value={ownerPassword}
                          onChange={(e) => setOwnerPassword(e.target.value)}
                          placeholder="Enter owner password"
                        />
                        <p className="text-xs text-muted-foreground">
                          Owner password allows unrestricted access to the PDF
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-muted-foreground" />
                      <Label>Permissions</Label>
                    </div>
                    <div className="space-y-2 pl-6">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="printing"
                          checked={allowPrinting}
                          onCheckedChange={(checked) => setAllowPrinting(checked as boolean)}
                        />
                        <label htmlFor="printing" className="text-sm">
                          Allow printing
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="copying"
                          checked={allowCopying}
                          onCheckedChange={(checked) => setAllowCopying(checked as boolean)}
                        />
                        <label htmlFor="copying" className="text-sm">
                          Allow copying text
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="modifying"
                          checked={allowModifying}
                          onCheckedChange={(checked) => setAllowModifying(checked as boolean)}
                        />
                        <label htmlFor="modifying" className="text-sm">
                          Allow modifying
                        </label>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={protectPdf}
                    disabled={isProtecting || !userPassword || userPassword !== confirmPassword}
                    className="w-full"
                  >
                    {isProtecting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Lock className="mr-2 h-4 w-4" />
                    )}
                    Protect PDF
                  </Button>
                </CardContent>
              </Card>
            )}
        </div>
      </div>
    </>
  );
}
