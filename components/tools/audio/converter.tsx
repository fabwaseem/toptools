"use client";

import { useState, useCallback } from "react";
import {
  Download,
  Trash2,
  Music,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Upload,
  Play,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  cn,
  formatFileSize,
  getFileExtension,
  generateId,
  formatDuration,
  truncateText,
} from "@/lib/utils";
import { apiEndpoints } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { FileUploader } from "@/components/common/file-uploader";

interface AudioFile {
  id: string;
  file: File;
  originalFormat: string;
  s3Url?: string; // S3 URL after upload
}

interface ConvertedAudio {
  id: string;
  file: File;
  originalFormat: string;
  convertedFormat: string;
  status: "converting" | "done" | "error";
  error?: string;
  progress?: number;
  convertedS3Url: string;
  s3Key: string;
  duration?: number;
  originalSize?: number;
  convertedSize?: number;
}

type OutputFormat =
  | "mp3"
  | "wav"
  | "ogg"
  | "aac"
  | "flac"
  | "m4a"
  | "opus"
  | "wma";

type Quality = "low" | "medium" | "high" | "very_high" | "lossless";

type Bitrate = "64k" | "96k" | "128k" | "192k" | "256k" | "320k";

type SampleRate =
  | "8000"
  | "11025"
  | "16000"
  | "22050"
  | "44100"
  | "48000"
  | "96000";

const FORMAT_INFO: Record<
  OutputFormat,
  { label: string; mimeType: string; extension: string }
> = {
  wav: { label: "WAV", mimeType: "audio/wav", extension: "wav" },
  mp3: { label: "MP3", mimeType: "audio/mpeg", extension: "mp3" },
  ogg: { label: "OGG", mimeType: "audio/ogg", extension: "ogg" },
  aac: { label: "AAC", mimeType: "audio/aac", extension: "aac" },
  flac: { label: "FLAC", mimeType: "audio/flac", extension: "flac" },
  m4a: { label: "M4A", mimeType: "audio/mp4", extension: "m4a" },
  opus: { label: "Opus", mimeType: "audio/opus", extension: "opus" },
  wma: { label: "WMA", mimeType: "audio/x-ms-wma", extension: "wma" },
};

const SUPPORTED_INPUT_FORMATS = [
  ".mp3",
  ".wav",
  ".ogg",
  ".aac",
  ".flac",
  ".m4a",
  ".webm",
  ".opus",
  ".wma",
];

export function AudioConverter() {
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [convertedAudios, setConvertedAudios] = useState<ConvertedAudio[]>([]);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("mp3");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [quality, setQuality] = useState<Quality | undefined>(undefined);
  const [bitrate, setBitrate] = useState<Bitrate>("128k");
  const [sampleRate, setSampleRate] = useState<SampleRate>("44100");
  const [channels, setChannels] = useState<1 | 2>(2);
  const [normalize, setNormalize] = useState(false);
  const [removeSilence, setRemoveSilence] = useState(false);
  const [fadeIn, setFadeIn] = useState("");
  const [fadeOut, setFadeOut] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState("");
  const [isConverting, setIsConverting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [conversionProgress, setConversionProgress] = useState(0);

  // Handle file selection - just store files, don't convert
  const handleFiles = useCallback((files: File[]) => {
    const audioFiles = files.filter((file) => {
      const extension = getFileExtension(file.name);
      if (SUPPORTED_INPUT_FORMATS.includes(`.${extension}`)) {
        return true;
      }
      return file.type.startsWith("audio/");
    });

    if (audioFiles.length === 0) {
      toast.error("Please select valid audio files");
      return;
    }

    const newAudioFiles: AudioFile[] = audioFiles.map((file) => ({
      id: generateId(),
      file,
      originalFormat:
        getFileExtension(file.name).toUpperCase() ||
        file.type.split("/")[1]?.toUpperCase() ||
        "Unknown",
    }));

    setAudioFiles((prev) => [...prev, ...newAudioFiles]);
    toast.success(`${audioFiles.length} file(s) added`);
  }, []);

  // Upload file to S3 using presigned URL
  const uploadFileToS3 = useCallback(async (file: File): Promise<string> => {
    // Get presigned URL from backend
    const response = await fetch(
      `${apiEndpoints.s3.presignedUploadUrl}?filename=${encodeURIComponent(
        file.name
      )}&contentType=${encodeURIComponent(file.type)}&folder=audio-inputs`,
      {
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to get presigned URL");
    }

    const { url, key } = await response.json();

    // Upload file directly to S3
    const uploadResponse = await fetch(url, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type,
      },
    });

    if (!uploadResponse.ok) {
      throw new Error("Failed to upload file to S3");
    }

    // Get presigned download URL
    const downloadUrlResponse = await fetch(
      `${apiEndpoints.s3.presignedDownloadUrl}?key=${encodeURIComponent(key)}`,
      {
        credentials: "include",
      }
    );

    if (!downloadUrlResponse.ok) {
      throw new Error("Failed to get download URL");
    }

    const { url: downloadUrl } = await downloadUrlResponse.json();

    return downloadUrl;
  }, []);

  // Convert all files
  const handleConvert = useCallback(async () => {
    if (audioFiles.length === 0) {
      toast.error("Please select audio files first");
      return;
    }

    setIsConverting(true);
    setUploadProgress(0);
    setConversionProgress(0);

    try {
      // Step 1: Upload all files to S3
      const s3UrlMap = new Map<string, string>(); // Map audioFile.id to S3 URL

      for (let i = 0; i < audioFiles.length; i++) {
        const audioFile = audioFiles[i];
        try {
          const s3Url = await uploadFileToS3(audioFile.file);
          s3UrlMap.set(audioFile.id, s3Url);

          // Update file with S3 URL
          setAudioFiles((prev) =>
            prev.map((a) => (a.id === audioFile.id ? { ...a, s3Url } : a))
          );

          setUploadProgress(((i + 1) / audioFiles.length) * 100);
        } catch (error) {
          toast.error(
            `Failed to upload ${audioFile.file.name}: ${
              error instanceof Error ? error.message : "Unknown error"
            }`
          );
          throw error;
        }
      }

      // Create ordered array of S3 URLs matching audioFiles order
      const s3Urls = audioFiles.map((af) => s3UrlMap.get(af.id)!);

      // Step 2: Create converted audio entries
      const convertedAudiosToAdd: ConvertedAudio[] = audioFiles.map(
        (audioFile) => ({
          id: audioFile.id,
          file: audioFile.file,
          originalFormat: audioFile.originalFormat,
          convertedFormat: outputFormat,
          status: "converting" as const,
          progress: 0,
          convertedS3Url: "",
          s3Key: "",
        })
      );

      setConvertedAudios(convertedAudiosToAdd);
      setConversionProgress(50);

      // Step 3: Convert all files in a single batch request
      try {
        // Prepare conversion options
        const convertOptions: Record<string, string | number> = {
          format: outputFormat,
        };

        if (quality) {
          convertOptions.quality = quality;
        } else if (bitrate) {
          convertOptions.bitrate = bitrate;
        }

        if (sampleRate) {
          convertOptions.sampleRate = sampleRate;
        }

        convertOptions.channels = channels;

        if (normalize) {
          convertOptions.normalize = "true";
        }

        if (removeSilence) {
          convertOptions.removeSilence = "true";
        }

        if (fadeIn) {
          convertOptions.fadeIn = fadeIn;
        }

        if (fadeOut) {
          convertOptions.fadeOut = fadeOut;
        }

        if (startTime) {
          convertOptions.startTime = startTime;
        }

        if (duration) {
          convertOptions.duration = duration;
        }

        // Send batch conversion request with all S3 URLs
        const convertResponse = await fetch(apiEndpoints.audio.convert, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            urls: s3Urls,
            ...convertOptions,
          }),
          credentials: "include",
        });

        if (!convertResponse.ok) {
          const errorText = await convertResponse.text();
          throw new Error(errorText || `HTTP ${convertResponse.status}`);
        }

        const { results } = await convertResponse.json();

        if (!Array.isArray(results) || results.length !== audioFiles.length) {
          throw new Error("Invalid response from server");
        }

        setConversionProgress(100);

        // Update all converted audios with results
        setConvertedAudios((prev) =>
          prev.map((audio, index) => {
            const result = results[index];
            if (!result || !result.convertedS3Url) {
              return {
                ...audio,
                status: "error" as const,
                error: "Invalid result from server",
              };
            }
            return {
              ...audio,
              status: "done" as const,
              progress: 100,
              convertedS3Url: result.convertedS3Url,
              s3Key: result.s3Key,
              duration: result.duration,
              originalSize: result.originalSize,
              convertedSize: result.convertedSize,
            };
          })
        );

        toast.success(
          `Successfully converted ${
            results.filter((r: any) => r?.convertedS3Url).length
          } file(s)`
        );
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Conversion failed";

        // Mark all as error
        setConvertedAudios((prev) =>
          prev.map((a) => ({
            ...a,
            status: "error" as const,
            error: errorMessage,
          }))
        );

        toast.error(`Conversion failed: ${errorMessage}`);
      }
    } catch (error) {
      toast.error(
        `Conversion failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsConverting(false);
      setUploadProgress(0);
      setConversionProgress(0);
    }
  }, [
    audioFiles,
    outputFormat,
    quality,
    bitrate,
    sampleRate,
    channels,
    normalize,
    removeSilence,
    fadeIn,
    fadeOut,
    startTime,
    duration,
    uploadFileToS3,
  ]);

  const removeAudio = useCallback((id: string) => {
    setAudioFiles((prev) => prev.filter((a) => a.id !== id));
    setConvertedAudios((prev) => prev.filter((a) => a.id !== id));
    toast.success("File removed");
  }, []);

  const downloadAudio = useCallback(
    (audio: ConvertedAudio) => {
      if (!audio.s3Key) {
        toast.error("No file available for download");
        return;
      }

      try {
        // Get original filename and create download filename
        const originalFile = audioFiles.find((a) => a.id === audio.id);
        const baseName =
          originalFile?.file.name.replace(/\.[^/.]+$/, "") || "audio";
        const formatInfo = FORMAT_INFO[audio.convertedFormat as OutputFormat];
        const extension = formatInfo?.extension || audio.convertedFormat;
        const downloadFilename = `${baseName}.${extension}`;

        // Create download URL with S3 key and filename
        const downloadUrl = apiEndpoints.s3.download(
          audio.s3Key,
          downloadFilename
        );

        // Let the browser handle the download
        // Create a temporary link and click it to trigger download
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = downloadFilename;
        link.target = "_blank"; // Open in new tab/window for better browser download handling
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success("Download started");
      } catch (error: any) {
        console.error("Download error:", error);
        toast.error(error.message || "Failed to start download");
      }
    },
    [audioFiles]
  );

  const downloadAll = useCallback(() => {
    const doneAudios = convertedAudios.filter(
      (a) => a.status === "done" && a.s3Key
    );
    if (doneAudios.length === 0) {
      toast.error("No converted files available");
      return;
    }

    // Let browser handle all downloads
    doneAudios.forEach((audio) => downloadAudio(audio));
    toast.success(`Started downloading ${doneAudios.length} file(s)`);
  }, [convertedAudios, downloadAudio]);

  const clearAll = useCallback(() => {
    setAudioFiles([]);
    setConvertedAudios([]);
    toast.success("All files cleared");
  }, []);

  const overallProgress = isConverting
    ? (uploadProgress + conversionProgress) / 2
    : 0;

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Music className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Audio Converter
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert audio files between different formats with advanced
              options
            </p>
          </div>

          {/* Upload Area - At Top */}
          <FileUploader
            onFilesSelected={handleFiles}
            accept={SUPPORTED_INPUT_FORMATS}
            multiple
            title="Upload Audio Files"
            description="Drag and drop audio files or click to browse"
            helperText="Supports MP3, WAV, OGG, AAC, FLAC, M4A, WebM, Opus, WMA"
            buttonText="Select Files"
          />

          {/* Selected Files List */}
          {audioFiles.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                  <div>
                    <CardTitle>Selected Files</CardTitle>
                    <CardDescription>
                      {audioFiles.length} file(s) ready to convert
                    </CardDescription>
                  </div>
                  <Button
                    onClick={clearAll}
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    Clear All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <TooltipProvider>
                  <div className="space-y-2">
                    {audioFiles.map((audioFile) => {
                      const isLongName = audioFile.file.name.length > 60;
                      return (
                        <div
                          key={audioFile.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors gap-2"
                        >
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                            <Music className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0 flex-1">
                              {isLongName ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span className="font-medium text-sm block truncate cursor-help">
                                      <span className="hidden sm:inline">
                                        {truncateText(audioFile.file.name, 60)}
                                      </span>
                                      <span className="sm:hidden">
                                        {truncateText(audioFile.file.name, 35)}
                                      </span>
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="max-w-xs wrap-break-word">
                                      {audioFile.file.name}
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                <span className="font-medium text-sm block truncate">
                                  {audioFile.file.name}
                                </span>
                              )}
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <Badge variant="outline" className="text-xs">
                                  {audioFile.originalFormat}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {formatFileSize(audioFile.file.size)}
                                </span>
                                {audioFile.s3Url && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    Uploaded
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <Button
                            onClick={() => removeAudio(audioFile.id)}
                            size="sm"
                            variant="ghost"
                            className="shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </TooltipProvider>
              </CardContent>
            </Card>
          )}

          {/* Settings */}
          {audioFiles.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Conversion Settings</CardTitle>
                <CardDescription>
                  Configure output format and conversion options
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Output Format */}
                <div>
                  <Label>Output Format</Label>
                  <Select
                    value={outputFormat}
                    onValueChange={(v) => setOutputFormat(v as OutputFormat)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(FORMAT_INFO).map(([format, info]) => (
                        <SelectItem key={format} value={format}>
                          {info.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Advanced Settings Checkbox */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="advanced-settings"
                    checked={showAdvanced}
                    onCheckedChange={(checked) =>
                      setShowAdvanced(checked === true)
                    }
                  />
                  <Label
                    htmlFor="advanced-settings"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Show Advanced Settings
                  </Label>
                </div>

                {/* Advanced Settings */}
                {showAdvanced && (
                  <div className="space-y-6 border-t pt-6">
                    {/* Quality & Bitrate Group */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold">
                        Quality & Bitrate
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Quality Preset</Label>
                          <Select
                            value={quality || ""}
                            onValueChange={(v) =>
                              setQuality(v ? (v as Quality) : undefined)
                            }
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Auto (use bitrate)" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Low (64kbps)</SelectItem>
                              <SelectItem value="medium">
                                Medium (128kbps)
                              </SelectItem>
                              <SelectItem value="high">
                                High (192kbps)
                              </SelectItem>
                              <SelectItem value="very_high">
                                Very High (320kbps)
                              </SelectItem>
                              <SelectItem value="lossless">Lossless</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {!quality && (
                          <div>
                            <Label>Bitrate</Label>
                            <Select
                              value={bitrate}
                              onValueChange={(v) => setBitrate(v as Bitrate)}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="64k">64 kbps</SelectItem>
                                <SelectItem value="96k">96 kbps</SelectItem>
                                <SelectItem value="128k">128 kbps</SelectItem>
                                <SelectItem value="192k">192 kbps</SelectItem>
                                <SelectItem value="256k">256 kbps</SelectItem>
                                <SelectItem value="320k">320 kbps</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Audio Properties Group */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold">
                        Audio Properties
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Sample Rate</Label>
                          <Select
                            value={sampleRate}
                            onValueChange={(v) =>
                              setSampleRate(v as SampleRate)
                            }
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="8000">8000 Hz</SelectItem>
                              <SelectItem value="11025">11025 Hz</SelectItem>
                              <SelectItem value="16000">16000 Hz</SelectItem>
                              <SelectItem value="22050">22050 Hz</SelectItem>
                              <SelectItem value="44100">
                                44100 Hz (CD Quality)
                              </SelectItem>
                              <SelectItem value="48000">
                                48000 Hz (Professional)
                              </SelectItem>
                              <SelectItem value="96000">
                                96000 Hz (High-Res)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Channels</Label>
                          <Select
                            value={channels.toString()}
                            onValueChange={(v) =>
                              setChannels(parseInt(v) as 1 | 2)
                            }
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">
                                Mono (1 channel)
                              </SelectItem>
                              <SelectItem value="2">
                                Stereo (2 channels)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    {/* Audio Effects Group */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold">Audio Effects</h3>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="normalize"
                            checked={normalize}
                            onCheckedChange={setNormalize}
                          />
                          <Label htmlFor="normalize">Normalize Audio</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="remove-silence"
                            checked={removeSilence}
                            onCheckedChange={setRemoveSilence}
                          />
                          <Label htmlFor="remove-silence">Remove Silence</Label>
                        </div>
                      </div>
                    </div>

                    {/* Trimming & Effects Group */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold">
                        Trimming & Fade Effects
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Start Time (seconds)</Label>
                          <Input
                            type="number"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            placeholder="0"
                            className="mt-1"
                            min="0"
                            step="0.1"
                          />
                        </div>

                        <div>
                          <Label>Duration (seconds)</Label>
                          <Input
                            type="number"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            placeholder="Full length"
                            className="mt-1"
                            min="0"
                            step="0.1"
                          />
                        </div>

                        <div>
                          <Label>Fade In (seconds)</Label>
                          <Input
                            type="number"
                            value={fadeIn}
                            onChange={(e) => setFadeIn(e.target.value)}
                            placeholder="0"
                            className="mt-1"
                            min="0"
                            max="10"
                            step="0.1"
                          />
                        </div>

                        <div>
                          <Label>Fade Out (seconds)</Label>
                          <Input
                            type="number"
                            value={fadeOut}
                            onChange={(e) => setFadeOut(e.target.value)}
                            placeholder="0"
                            className="mt-1"
                            min="0"
                            max="10"
                            step="0.1"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Convert Button */}
          {audioFiles.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                {isConverting && (
                  <div className="mb-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Overall Progress</span>
                      <span>{Math.round(overallProgress)}%</span>
                    </div>
                    <Progress value={overallProgress} className="h-2" />
                  </div>
                )}
                <Button
                  onClick={handleConvert}
                  disabled={isConverting}
                  className="w-full"
                  size="lg"
                >
                  {isConverting ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Converting...
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5 mr-2" />
                      Convert {audioFiles.length} File(s)
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Converted Files */}
          {convertedAudios.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                  <div>
                    <CardTitle>Converted Files</CardTitle>
                    <CardDescription>
                      {
                        convertedAudios.filter((a) => a.status === "done")
                          .length
                      }{" "}
                      of {convertedAudios.length} files converted
                    </CardDescription>
                  </div>
                  <Button
                    onClick={downloadAll}
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    Download All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <TooltipProvider>
                  <div className="space-y-4">
                    {convertedAudios.map((audio) => {
                      const originalFile = audioFiles.find(
                        (a) => a.id === audio.id
                      );
                      const fileName =
                        originalFile?.file.name || audio.file.name;
                      const isLongName = fileName.length > 60;
                      return (
                        <div
                          key={audio.id}
                          className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <Music className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground mt-0.5 shrink-0" />
                            <div className="flex-1 min-w-0">
                              {/* Filename with tooltip for long names */}
                              {isLongName ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="mb-2">
                                      <span className="font-medium text-sm block truncate cursor-help">
                                        <span className="hidden sm:inline">
                                          {truncateText(fileName, 60)}
                                        </span>
                                        <span className="sm:hidden">
                                          {truncateText(fileName, 30)}
                                        </span>
                                      </span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="max-w-xs wrap-break-word">
                                      {fileName}
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                <div className="mb-2">
                                  <span className="font-medium text-sm block wrap-break-word">
                                    {fileName}
                                  </span>
                                </div>
                              )}

                              {/* Format badges */}
                              <div className="flex items-center gap-1.5 sm:gap-2 mb-2 flex-wrap">
                                <Badge variant="outline" className="text-xs">
                                  {audio.originalFormat}
                                </Badge>
                                <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                                <Badge variant="outline" className="text-xs">
                                  {FORMAT_INFO[
                                    audio.convertedFormat as OutputFormat
                                  ]?.label ||
                                    audio.convertedFormat.toUpperCase()}
                                </Badge>
                                <Badge variant="secondary" className="text-xs">
                                  S3
                                </Badge>
                              </div>

                              {/* File metadata - stack on mobile */}
                              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-3 text-xs text-muted-foreground">
                                {audio.originalSize && (
                                  <span>
                                    Original:{" "}
                                    {formatFileSize(audio.originalSize)}
                                  </span>
                                )}
                                {audio.convertedSize && (
                                  <span>
                                    Converted:{" "}
                                    {formatFileSize(audio.convertedSize)}
                                  </span>
                                )}
                                {audio.duration && (
                                  <span>
                                    Duration: {formatDuration(audio.duration)}
                                  </span>
                                )}
                              </div>
                              {audio.status === "converting" && (
                                <div className="mt-2">
                                  <Progress
                                    value={audio.progress || 0}
                                    className="h-2"
                                  />
                                </div>
                              )}
                              {audio.status === "error" && (
                                <div className="mt-2 flex items-center gap-2 text-destructive text-sm">
                                  <AlertCircle className="h-4 w-4 shrink-0" />
                                  <span className="wrap-break-word">
                                    {audio.error || "Conversion failed"}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          {/* Actions - full width on mobile, shrink on desktop */}
                          <div className="flex items-center justify-end sm:justify-start gap-2 shrink-0 sm:flex-col sm:items-end">
                            {audio.status === "converting" && (
                              <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            )}
                            {audio.status === "done" && (
                              <>
                                <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                                <Button
                                  onClick={() => downloadAudio(audio)}
                                  size="sm"
                                  variant="outline"
                                  className="w-full sm:w-auto"
                                >
                                  <Download className="h-4 w-4 sm:mr-2" />
                                  <span className="hidden sm:inline">
                                    Download
                                  </span>
                                </Button>
                              </>
                            )}
                            {audio.status === "error" && (
                              <Button
                                onClick={handleConvert}
                                size="sm"
                                variant="outline"
                                className="w-full sm:w-auto"
                              >
                                Retry
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </TooltipProvider>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
