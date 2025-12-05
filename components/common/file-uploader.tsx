"use client";

import { useCallback, ReactNode } from "react";
import { useDropzone, Accept } from "react-dropzone";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface FileUploaderProps {
  /**
   * Callback when files are selected/dropped
   */
  onFilesSelected: (files: File[]) => void;

  /**
   * Accepted file types (MIME types or extensions)
   * Example: ["image/*", ".pdf", "audio/mpeg"]
   */
  accept?: string[] | Accept;

  /**
   * Whether to allow multiple file selection
   */
  multiple?: boolean;

  /**
   * Maximum file size in bytes
   */
  maxSize?: number;

  /**
   * Minimum file size in bytes
   */
  minSize?: number;

  /**
   * Custom title for the upload area
   */
  title?: string;

  /**
   * Custom description/subtitle
   */
  description?: string;

  /**
   * Helper text showing supported formats
   */
  helperText?: string;

  /**
   * Whether to wrap in a Card component
   */
  wrapped?: boolean;

  /**
   * Custom className for the upload area
   */
  className?: string;

  /**
   * Custom icon to display
   */
  icon?: ReactNode;

  /**
   * Custom upload button text
   */
  buttonText?: string;

  /**
   * Whether to show upload button
   */
  showButton?: boolean;

  /**
   * Error message to display
   */
  error?: string;

  /**
   * Disabled state
   */
  disabled?: boolean;

  /**
   * Custom validator function
   */
  validator?: (file: File) => { code: string; message: string } | null;
}

/**
 * Convert string array to react-dropzone Accept format
 * react-dropzone expects: { "audio/mpeg": [".mp3"], "image/png": [".png"] }
 * NOT: { "audio": [".mp3"] } - that's invalid!
 */
function convertAcceptToDropzoneFormat(accept?: string[]): Accept | undefined {
  if (!accept || accept.length === 0) return undefined;

  const acceptMap: Record<string, string[]> = {};

  // Extension to MIME type mapping
  const extensionToMime: Record<string, string> = {
    pdf: "application/pdf",
    json: "application/json",
    xml: "application/xml",
    zip: "application/zip",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    ogg: "audio/ogg",
    aac: "audio/aac",
    flac: "audio/flac",
    m4a: "audio/mp4",
    opus: "audio/opus",
    wma: "audio/x-ms-wma",
    webm: "audio/webm",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
  };

  accept.forEach((type) => {
    // Skip invalid entries
    if (!type || type.trim() === "") return;

    const normalizedType = type.trim();

    // Handle extensions like ".mp3"
    if (normalizedType.startsWith(".")) {
      const ext = normalizedType.substring(1).toLowerCase();
      const mimeType = extensionToMime[ext];

      if (mimeType && mimeType.includes("/")) {
        // Group extensions by their full MIME type (e.g., "audio/mpeg")
        if (!acceptMap[mimeType]) {
          acceptMap[mimeType] = [];
        }
        const extWithDot = `.${ext}`;
        if (!acceptMap[mimeType].includes(extWithDot)) {
          acceptMap[mimeType].push(extWithDot);
        }
      }
      // Skip extensions that don't have a valid MIME type mapping
    }
    // Handle full MIME types like "audio/mpeg" or "image/*"
    else if (normalizedType.includes("/")) {
      const [mainType, subType] = normalizedType.split("/");

      // Handle wildcards like "audio/*"
      if (subType === "*") {
        // For wildcards, we need to use the full format "audio/*"
        const wildcardType = `${mainType}/*`;
        if (!acceptMap[wildcardType]) {
          acceptMap[wildcardType] = [];
        }
      }
      // Handle full MIME types like "audio/mpeg"
      else if (mainType && subType && !subType.includes(" ")) {
        // Map common invalid types
        let validMimeType = normalizedType;
        if (normalizedType === "audio/mp3") {
          validMimeType = "audio/mpeg";
        } else if (normalizedType === "audio/m4a") {
          validMimeType = "audio/mp4";
        }

        if (!acceptMap[validMimeType]) {
          acceptMap[validMimeType] = [];
        }
        // Add extension if we know it
        const extEntry = Object.entries(extensionToMime).find(
          ([, mime]) => mime === validMimeType
        );
        if (extEntry) {
          const extWithDot = `.${extEntry[0]}`;
          if (!acceptMap[validMimeType].includes(extWithDot)) {
            acceptMap[validMimeType].push(extWithDot);
          }
        }
      }
    }
  });

  // Filter out invalid entries and ensure all keys are valid MIME types
  const validAcceptMap: Accept = {};

  Object.entries(acceptMap).forEach(([key, value]) => {
    // Only include entries with valid MIME type format (type/subtype) and non-empty arrays
    if (key.includes("/") && Array.isArray(value) && value.length > 0) {
      validAcceptMap[key] = value;
    }
  });

  return Object.keys(validAcceptMap).length > 0 ? validAcceptMap : undefined;
}

export function FileUploader({
  onFilesSelected,
  accept,
  multiple = false,
  maxSize,
  minSize,
  title = "Upload Files",
  description = "Drag and drop files or click to browse",
  helperText,
  wrapped = true,
  className,
  icon,
  buttonText = "Select Files",
  showButton = true,
  error,
  disabled = false,
  validator,
}: FileUploaderProps) {
  // Convert accept format if it's a string array
  const dropzoneAccept = Array.isArray(accept)
    ? convertAcceptToDropzoneFormat(accept)
    : accept;

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      if (rejectedFiles.length > 0) {
        const firstRejection = rejectedFiles[0];
        if (firstRejection.errors) {
          const errorMessages = firstRejection.errors.map(
            (err: any) => err.message
          );
          console.warn("File rejected:", errorMessages.join(", "));
        }
      }

      if (acceptedFiles.length > 0) {
        onFilesSelected(acceptedFiles);
      }
    },
    [onFilesSelected]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      accept: dropzoneAccept,
      multiple,
      maxSize,
      minSize,
      disabled,
      validator,
      noClick: false, // Always allow clicking on the whole area
      noKeyboard: false,
    });

  const uploadArea = (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed rounded-lg p-12 text-center transition-colors cursor-pointer",
        isDragActive && !isDragReject
          ? "border-primary bg-primary/5"
          : isDragReject
          ? "border-destructive bg-destructive/5"
          : "border-muted-foreground/25 hover:border-primary/50",
        disabled && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
    >
      <input {...getInputProps()} />

      {icon || (
        <Upload
          className={cn(
            "h-12 w-12 mx-auto mb-4 transition-colors",
            isDragActive && !isDragReject
              ? "text-primary"
              : isDragReject
              ? "text-destructive"
              : "text-muted-foreground"
          )}
        />
      )}

      <p
        className={cn(
          "text-lg font-medium mb-2",
          isDragActive && !isDragReject && "text-primary",
          isDragReject && "text-destructive"
        )}
      >
        {isDragActive
          ? isDragReject
            ? "File type not supported"
            : "Drop files here"
          : description}
      </p>

      {helperText && (
        <p className="text-sm text-muted-foreground mb-4">{helperText}</p>
      )}

      {error && <p className="text-sm text-destructive mt-2">{error}</p>}

      {showButton && (
        <Button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            // The whole area is clickable, but button provides visual feedback
          }}
          disabled={disabled}
          className="mt-2"
        >
          {buttonText}
        </Button>
      )}
    </div>
  );

  if (wrapped) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>{uploadArea}</CardContent>
      </Card>
    );
  }

  return uploadArea;
}
