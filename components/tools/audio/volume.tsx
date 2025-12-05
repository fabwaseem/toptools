"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  Music,
  Loader2,
  Play,
  Pause,
  Trash2,
  Volume2,
  VolumeX,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { cn } from "@/lib/utils";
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
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

const VOLUME_PRESETS = [0, 25, 50, 75, 100, 125, 150, 175, 200];

export function VolumeChanger() {
  const [file, setFile] = useState<File | null>(null);
  const [volume, setVolume] = useState(100); // Percentage (0-200)
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [originalDuration, setOriginalDuration] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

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

  const handleFileSelect = useCallback(
    async (selectedFile: File) => {
      if (
        !selectedFile.type.includes("audio/") &&
        !selectedFile.name.match(/\.(mp3|wav|ogg|aac|flac|m4a|webm)$/i)
      ) {
        toast.error("Please select a valid audio file");
        return;
      }

      setFile(selectedFile);
      setIsProcessing(true);

      try {
        const duration = await getAudioDuration(selectedFile);
        setOriginalDuration(duration);

        // Create preview URL
        const url = URL.createObjectURL(selectedFile);
        setAudioUrl(url);

        // Process at default volume
        await processAudio(selectedFile, 100);
        toast.success("Audio file loaded successfully");
      } catch (error) {
        toast.error("Failed to load audio file");
        console.error(error);
      } finally {
        setIsProcessing(false);
      }
    },
    [getAudioDuration]
  );

  const processAudio = useCallback(
    async (audioFile: File, targetVolume: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const audioContext = new (window.AudioContext ||
              (window as any).webkitAudioContext)();
            const arrayBuffer = e.target?.result as ArrayBuffer;
            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

            // Create offline context for processing
            const sampleRate = audioBuffer.sampleRate;
            const length = audioBuffer.length;
            const offlineContext = new OfflineAudioContext(
              audioBuffer.numberOfChannels,
              length,
              sampleRate
            );

            // Create buffer source
            const source = offlineContext.createBufferSource();
            source.buffer = audioBuffer;

            // Create gain node for volume adjustment
            const gainNode = offlineContext.createGain();
            // Convert percentage to gain value (0% = 0.0, 100% = 1.0, 200% = 2.0)
            gainNode.gain.value = targetVolume / 100;

            // Connect: source -> gain -> destination
            source.connect(gainNode);
            gainNode.connect(offlineContext.destination);
            source.start(0);

            // Render to get processed audio
            const renderedBuffer = await offlineContext.startRendering();

            // Convert to WAV
            const wavBlob = audioBufferToWAV(renderedBuffer);
            setProcessedBlob(wavBlob);

            resolve();
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(audioFile);
      });
    },
    []
  );

  const audioBufferToWAV = (buffer: AudioBuffer): Blob => {
    const length = buffer.length;
    const numberOfChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const bytesPerSample = 2; // 16-bit
    const blockAlign = numberOfChannels * bytesPerSample;
    const byteRate = sampleRate * blockAlign;
    const dataSize = length * blockAlign;
    const arrayBuffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(arrayBuffer);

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
    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let channel = 0; channel < numberOfChannels; channel++) {
        const sample = Math.max(
          -1,
          Math.min(1, buffer.getChannelData(channel)[i])
        );
        view.setInt16(
          offset,
          sample < 0 ? sample * 0x8000 : sample * 0x7fff,
          true
        );
        offset += 2;
      }
    }

    return new Blob([arrayBuffer], { type: "audio/wav" });
  };

  const handleVolumeChange = useCallback(
    async (newVolume: number) => {
      setVolume(newVolume);
      if (file) {
        setIsProcessing(true);
        try {
          await processAudio(file, newVolume);
        } catch (error) {
          toast.error("Failed to process audio");
          console.error(error);
        } finally {
          setIsProcessing(false);
        }
      }
    },
    [file, processAudio]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) handleFileSelect(droppedFile);
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const togglePlayback = useCallback(() => {
    if (!audioRef.current && processedBlob) {
      const url = URL.createObjectURL(processedBlob);
      const audio = new Audio(url);
      audio.volume = volume / 100; // Set playback volume
      audioRef.current = audio;
      audio.onended = () => {
        setIsPlaying(false);
        audioRef.current = null;
        URL.revokeObjectURL(url);
      };
      audio.play();
      setIsPlaying(true);
    } else if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  }, [processedBlob, volume, isPlaying]);

  const downloadProcessed = useCallback(() => {
    if (!processedBlob) {
      toast.error("No processed file available");
      return;
    }

    const url = URL.createObjectURL(processedBlob);
    const a = document.createElement("a");
    a.href = url;
    const baseName = file?.name.split(".")[0] || "audio";
    const volumeLabel = volume === 100 ? "normal" : `${volume}percent`;
    a.download = `${baseName}-${volumeLabel}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Download started");
  }, [processedBlob, file, volume]);

  const reset = useCallback(() => {
    setVolume(100);
    if (file) {
      handleVolumeChange(100);
    }
  }, [file, handleVolumeChange]);

  const clearFile = useCallback(() => {
    setFile(null);
    setProcessedBlob(null);
    setOriginalDuration(null);
    setVolume(100);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.success("File cleared");
  }, [audioUrl]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [audioUrl]);

  // Update playback volume when volume changes
  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume, isPlaying]);

  const getVolumeIcon = () => {
    if (volume === 0) return VolumeX;
    if (volume < 50) return Volume2;
    return Volume2;
  };

  const VolumeIcon = getVolumeIcon();

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Volume2 className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Audio Volume Changer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Adjust the volume level of audio files
            </p>
          </div>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>How It Works</AlertTitle>
            <AlertDescription>
              Upload an audio file and adjust its volume level. You can increase
              or decrease the volume from 0% (mute) to 200% (double volume). The
              audio will be processed and you can preview and download the
              result.
            </AlertDescription>
          </Alert>

          {/* Upload Area */}
          {!file && (
            <Card>
              <CardHeader>
                <CardTitle>Upload Audio File</CardTitle>
                <CardDescription>
                  Select an audio file to adjust its volume
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={cn(
                    "border-2 border-dashed rounded-lg p-12 text-center transition-colors",
                    isDragging
                      ? "border-primary bg-primary/5"
                      : "border-muted-foreground/25 hover:border-primary/50"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={(e) =>
                      e.target.files?.[0] && handleFileSelect(e.target.files[0])
                    }
                    className="hidden"
                  />
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">
                    Drag and drop an audio file here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Supports MP3, WAV, OGG, AAC, FLAC, M4A, WebM
                  </p>
                  <Button onClick={() => fileInputRef.current?.click()}>
                    Select Audio File
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Volume Controls */}
          {file && (
            <>
              {/* File Info */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>File Information</CardTitle>
                      <CardDescription>{file.name}</CardDescription>
                    </div>
                    <Button onClick={clearFile} variant="outline" size="sm">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-muted-foreground">File Size</Label>
                      <p className="font-medium">{formatFileSize(file.size)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Duration</Label>
                      <p className="font-medium">
                        {originalDuration
                          ? formatDuration(originalDuration)
                          : "Unknown"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Format</Label>
                      <p className="font-medium">MP3</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Volume Control */}
              <Card>
                <CardHeader>
                  <CardTitle>Volume Control</CardTitle>
                  <CardDescription>
                    Adjust the volume level of your audio file
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Volume Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>Volume Level</Label>
                      <Badge
                        variant="outline"
                        className="text-lg font-bold flex items-center gap-2"
                      >
                        <VolumeIcon className="h-4 w-4" />
                        {volume}%
                      </Badge>
                    </div>
                    <Slider
                      value={[volume]}
                      onValueChange={(values) => handleVolumeChange(values[0])}
                      min={0}
                      max={200}
                      step={1}
                      disabled={isProcessing}
                      className="mb-4"
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>0% (Mute)</span>
                      <span>100% (Normal)</span>
                      <span>200% (2x)</span>
                    </div>
                  </div>

                  {/* Manual Input */}
                  <div>
                    <Label htmlFor="volume-input">Volume Value (%)</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        id="volume-input"
                        type="number"
                        min="0"
                        max="200"
                        step="1"
                        value={volume}
                        onChange={(e) => {
                          const value = parseInt(e.target.value);
                          if (!isNaN(value) && value >= 0 && value <= 200) {
                            handleVolumeChange(value);
                          }
                        }}
                        className="w-32"
                      />
                      <Button onClick={reset} variant="outline" size="sm">
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Reset to 100%
                      </Button>
                    </div>
                  </div>

                  {/* Volume Presets */}
                  <div>
                    <Label className="mb-2 block">Quick Presets</Label>
                    <div className="flex flex-wrap gap-2">
                      {VOLUME_PRESETS.map((preset) => (
                        <Button
                          key={preset}
                          variant={volume === preset ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleVolumeChange(preset)}
                          disabled={isProcessing}
                        >
                          {preset === 0 ? (
                            <>
                              <VolumeX className="h-4 w-4 mr-1" />
                              Mute
                            </>
                          ) : (
                            `${preset}%`
                          )}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Volume Warning */}
                  {volume > 150 && (
                    <Alert className="border-yellow-500/50 bg-yellow-500/10">
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <AlertTitle>High Volume Warning</AlertTitle>
                      <AlertDescription>
                        Volume levels above 150% may cause audio distortion or
                        clipping. Use with caution.
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Processing Indicator */}
                  {isProcessing && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing audio...</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Preview and Download */}
              {processedBlob && (
                <Card>
                  <CardHeader>
                    <CardTitle>Preview & Download</CardTitle>
                    <CardDescription>
                      Preview the modified audio and download it
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">
                          {file.name.split(".")[0]}-
                          {volume === 100 ? "normal" : `${volume}percent`}.wav
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(processedBlob.size)} •{" "}
                          {originalDuration
                            ? formatDuration(originalDuration)
                            : "Unknown"}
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
                        <Button onClick={downloadProcessed} size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
