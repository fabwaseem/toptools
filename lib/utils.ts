import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format file size in bytes to human-readable string
 * @param bytes - File size in bytes
 * @returns Formatted string (e.g., "1.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Get file extension from filename
 * @param filename - Full filename or path
 * @returns File extension in lowercase (without the dot)
 */
export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() || "";
}

/**
 * Generate a random ID string
 * @param length - Optional length (default: 7)
 * @returns Random alphanumeric string
 */
export function generateId(length: number = 7): string {
  return Math.random()
    .toString(36)
    .substring(2, length + 2);
}

/**
 * Format duration in seconds to human-readable format (MM:SS or HH:MM:SS)
 * @param seconds - Duration in seconds
 * @returns Formatted string (e.g., "4:54" or "1:23:45")
 */
export function formatDuration(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Truncate text with ellipsis if it exceeds max length
 * @param text - Text to truncate
 * @param maxLength - Maximum length before truncation
 * @returns Truncated text with ellipsis if needed
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + "...";
}

/**
 * Validate file type against accepted MIME types
 * @param file - File object to validate
 * @param acceptedTypes - Array of accepted MIME types or extensions
 * @returns True if file type is accepted
 */
export function validateFileType(file: File, acceptedTypes: string[]): boolean {
  return acceptedTypes.some((type) => {
    // Check MIME type
    if (file.type && file.type.includes(type)) {
      return true;
    }

    // Check extension
    const extension = getFileExtension(file.name);
    if (type.startsWith(".")) {
      return extension === type.substring(1);
    }

    // Check if type contains the extension pattern
    if (type.includes("/")) {
      const [, subtype] = type.split("/");
      return file.type.includes(subtype) || extension === subtype.toLowerCase();
    }

    return extension === type.toLowerCase();
  });
}
