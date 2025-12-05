"use client";

import { useState, useCallback, useRef } from "react";
import {
  Download,
  Trash2,
  Music,
  Loader2,
  CheckCircle2,
  AlertCircle,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Info,
  Play,
  Pause,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn, formatFileSize, formatDuration } from "@/lib/utils";
import { FileUploader } from "@/components/common/file-uploader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AudioFile {
  id: string;
  file: File;
  name: string;
  duration: number | null;
  status: "pending" | "loaded" | "error";
  error?: string;
}

const SUPPORTED_INPUT_FORMATS = [
  ".mp3",
  ".wav",
  ".ogg",
  ".aac",
  ".flac",
  ".m4a",
  ".webm",
  ".opus",
];

export function AudioMerger() {
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [isMerging, setIsMerging] = useState(false);
  const [mergeProgress, setMergeProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const getAudioDuration = useCallback(async (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const audio = new Audio(url);
      audio.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        resolve(audio.duration);
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Failed to load audio metadata"));
      };
    });
  }, []);

  const handleFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) {
        toast.error("Please select valid audio files");
        return;
      }

      const newFiles: AudioFile[] = files.map((file) => ({
        id: Math.random().toString(36).substring(7),
        file,
        name: file.name,
        duration: null,
        status: "pending" as const,
      }));

      setAudioFiles((prev) => [...prev, ...newFiles]);

      // Load durations
      for (const audioFile of newFiles) {
        try {
          const duration = await getAudioDuration(audioFile.file);
          setAudioFiles((prev) =>
            prev.map((f) =>
              f.id === audioFile.id
                ? { ...f, duration, status: "loaded" as const }
                : f
            )
          );
        } catch (error) {
          setAudioFiles((prev) =>
            prev.map((f) =>
              f.id === audioFile.id
                ? {
                    ...f,
                    status: "error" as const,
                    error: "Failed to load audio",
                  }
                : f
            )
          );
        }
      }

      toast.success(`${files.length} audio file(s) added`);
    },
    [getAudioDuration]
  );

  const removeFile = useCallback(
    (id: string) => {
      setAudioFiles((prev) => prev.filter((f) => f.id !== id));
      if (mergedBlob) {
        setMergedBlob(null);
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
          setAudioUrl(null);
        }
      }
      toast.success("File removed");
    },
    [mergedBlob, audioUrl]
  );

  const moveFile = useCallback((id: string, direction: "up" | "down") => {
    setAudioFiles((prev) => {
      const index = prev.findIndex((f) => f.id === id);
      if (index === -1) return prev;

      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newFiles = [...prev];
      [newFiles[index], newFiles[newIndex]] = [
        newFiles[newIndex],
        newFiles[index],
      ];
      return newFiles;
    });
  }, []);

  const mergeAudios = useCallback(async () => {
    if (audioFiles.length < 2) {
      toast.error("Please add at least 2 audio files to merge");
      return;
    }

    const validFiles = audioFiles.filter((f) => f.status === "loaded");
    if (validFiles.length < 2) {
      toast.error("Please ensure all files are loaded successfully");
      return;
    }

    setIsMerging(true);
    setMergeProgress(0);

    try {
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();

      // Decode all audio files
      setMergeProgress(10);
      const audioBuffers: AudioBuffer[] = [];
      let totalLength = 0;
      let maxChannels = 1;
      let sampleRate = 44100;

      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i].file;
        const arrayBuffer = await file.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        audioBuffers.push(audioBuffer);

        totalLength += audioBuffer.length;
        maxChannels = Math.max(maxChannels, audioBuffer.numberOfChannels);
        sampleRate = audioBuffer.sampleRate;

        setMergeProgress(10 + ((i + 1) * 60) / validFiles.length);
      }

      // Create merged buffer
      setMergeProgress(70);
      const mergedBuffer = audioContext.createBuffer(
        maxChannels,
        totalLength,
        sampleRate
      );

      // Copy each buffer into the merged buffer
      let offset = 0;
      for (const buffer of audioBuffers) {
        for (let channel = 0; channel < maxChannels; channel++) {
          const sourceData = buffer.getChannelData(
            Math.min(channel, buffer.numberOfChannels - 1)
          );
          const targetData = mergedBuffer.getChannelData(channel);
          for (let i = 0; i < buffer.length; i++) {
            targetData[offset + i] = sourceData[i];
          }
        }
        offset += buffer.length;
      }

      setMergeProgress(90);

      // Convert to WAV
      const length = mergedBuffer.length;
      const numberOfChannels = mergedBuffer.numberOfChannels;
      const bytesPerSample = 2; // 16-bit
      const blockAlign = numberOfChannels * bytesPerSample;
      const byteRate = sampleRate * blockAlign;
      const dataSize = length * blockAlign;
      const buffer = new ArrayBuffer(44 + dataSize);
      const view = new DataView(buffer);

      // WAV header
      const writeString = (offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
          view.setUint8(offset + i, string.charCodeAt(i));
        }
      };

      writeString(0, "RIFF");
      view.setUint32(4, 36 + dataSize, true);
      writeString(8, "WAVE");
      writeString(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, numberOfChannels, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, byteRate, true);
      view.setUint16(32, blockAlign, true);
      view.setUint16(34, 16, true);
      writeString(36, "data");
      view.setUint32(40, dataSize, true);

      // Convert float samples to 16-bit PCM
      let dataOffset = 44;
      for (let i = 0; i < length; i++) {
        for (let channel = 0; channel < numberOfChannels; channel++) {
          const sample = Math.max(
            -1,
            Math.min(1, mergedBuffer.getChannelData(channel)[i])
          );
          view.setInt16(
            dataOffset,
            sample < 0 ? sample * 0x8000 : sample * 0x7fff,
            true
          );
          dataOffset += 2;
        }
      }

      const mergedBlob = new Blob([buffer], { type: "audio/wav" });
      setMergedBlob(mergedBlob);

      // Create preview URL
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      const url = URL.createObjectURL(mergedBlob);
      setAudioUrl(url);

      setMergeProgress(100);
      setIsMerging(false);
      toast.success("Audio files merged successfully!");
    } catch (error) {
      setIsMerging(false);
      const errorMessage =
        error instanceof Error ? error.message : "Merge failed";
      toast.error(errorMessage);
    }
  }, [audioFiles, audioUrl]);

  const downloadMerged = useCallback(() => {
    if (!mergedBlob) {
      toast.error("No merged file available");
      return;
    }

    const url = URL.createObjectURL(mergedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `merged-audio-${Date.now()}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Download started");
  }, [mergedBlob]);

  const togglePlayback = useCallback(() => {
    if (!audioUrl) return;

    if (!audioRef.current) {
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setIsPlaying(false);
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [audioUrl, isPlaying]);

  const clearAll = useCallback(() => {
    audioFiles.forEach((file) => {
      // Cleanup if needed
    });
    setAudioFiles([]);
    setMergedBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
    }
    toast.success("All files cleared");
  }, [audioFiles, audioUrl]);

  const totalDuration = audioFiles.reduce(
    (sum, file) => sum + (file.duration || 0),
    0
  );

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Music className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Audio Merger
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Merge multiple audio files into a single file
            </p>
          </div>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>How It Works</AlertTitle>
            <AlertDescription>
              Upload multiple audio files and arrange them in the order you want
              them merged. The files will be combined sequentially into a single
              WAV file. You can preview the merged audio before downloading.
            </AlertDescription>
          </Alert>

          {/* Upload Area */}
          <FileUploader
            onFilesSelected={handleFiles}
            accept={SUPPORTED_INPUT_FORMATS}
            multiple
            title="Upload Audio Files"
            description="Drag and drop audio files or click to browse (minimum 2 files required)"
            helperText="Supports MP3, WAV, OGG, AAC, FLAC, M4A, WebM, Opus"
            wrapped
          />

          {/* File List */}
          {audioFiles.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Audio Files ({audioFiles.length})</CardTitle>
                    <CardDescription>
                      Total duration: {formatDuration(totalDuration)}
                    </CardDescription>
                  </div>
                  <Button onClick={clearAll} variant="outline" size="sm">
                    Clear All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {audioFiles.map((file, index) => (
                    <div
                      key={file.id}
                      className={cn(
                        "flex items-center gap-4 p-4 border rounded-lg",
                        file.status === "error" && "border-destructive"
                      )}
                    >
                      <GripVertical className="h-5 w-5 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Music className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="font-medium truncate">
                            {file.name}
                          </span>
                          <Badge variant="outline" className="shrink-0">
                            {index + 1}
                          </Badge>
                          {file.status === "loaded" && file.duration && (
                            <Badge variant="secondary" className="shrink-0">
                              {formatDuration(file.duration)}
                            </Badge>
                          )}
                          {file.status === "error" && (
                            <Badge variant="destructive" className="shrink-0">
                              Error
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatFileSize(file.file.size)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          onClick={() => moveFile(file.id, "up")}
                          variant="ghost"
                          size="sm"
                          disabled={index === 0}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => moveFile(file.id, "down")}
                          variant="ghost"
                          size="sm"
                          disabled={index === audioFiles.length - 1}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => removeFile(file.id)}
                          variant="ghost"
                          size="sm"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {audioFiles.length >= 2 && (
                  <div className="mt-6">
                    <Button
                      onClick={mergeAudios}
                      disabled={isMerging || audioFiles.length < 2}
                      className="w-full"
                      size="lg"
                    >
                      {isMerging ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Merging... {Math.round(mergeProgress)}%
                        </>
                      ) : (
                        <>
                          <Music className="h-4 w-4 mr-2" />
                          Merge Audio Files
                        </>
                      )}
                    </Button>
                    {isMerging && (
                      <Progress value={mergeProgress} className="mt-2" />
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Merged Result */}
          {mergedBlob && (
            <Card>
              <CardHeader>
                <CardTitle>Merged Audio</CardTitle>
                <CardDescription>
                  Preview and download your merged audio file
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">merged-audio.wav</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(mergedBlob.size)} •{" "}
                      {formatDuration(totalDuration)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={togglePlayback}
                      variant="outline"
                      size="sm"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-4 w-4 mr-2" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Play
                        </>
                      )}
                    </Button>
                    <Button onClick={downloadMerged} size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
