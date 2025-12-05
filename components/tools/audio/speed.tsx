"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Download,
  Music,
  Loader2,
  Play,
  Pause,
  Trash2,
  Zap,
  RotateCcw,
  PlayCircle,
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
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

const SPEED_PRESETS = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];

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

export function AudioSpeedChanger() {
  const [file, setFile] = useState<File | null>(null);
  const [speed, setSpeed] = useState(1.0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [originalDuration, setOriginalDuration] = useState<number | null>(null);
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

  const handleFileSelect = useCallback(
    async (files: File[]) => {
      if (files.length === 0) {
        toast.error("Please select a valid audio file");
        return;
      }

      const selectedFile = files[0];
      setFile(selectedFile);
      setProcessedBlob(null); // Clear any previous processed file

      try {
        const duration = await getAudioDuration(selectedFile);
        setOriginalDuration(duration);

        // Create preview URL for original file
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }
        const url = URL.createObjectURL(selectedFile);
        setAudioUrl(url);

        toast.success("Audio file loaded successfully");
      } catch (error) {
        toast.error("Failed to load audio file");
        console.error(error);
      }
    },
    [getAudioDuration, audioUrl]
  );

  const processAudio = useCallback(
    async (audioFile: File, targetSpeed: number): Promise<void> => {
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
            const length = Math.floor(audioBuffer.length / targetSpeed);
            const offlineContext = new OfflineAudioContext(
              audioBuffer.numberOfChannels,
              length,
              sampleRate
            );

            // Create buffer source
            const source = offlineContext.createBufferSource();
            source.buffer = audioBuffer;
            source.playbackRate.value = targetSpeed;

            // Connect to destination
            source.connect(offlineContext.destination);
            source.start(0);

            // Render to get processed audio
            const renderedBuffer = await offlineContext.startRendering();

            // Convert to WAV
            const wavBlob = audioBufferToWAV(renderedBuffer);
            setProcessedBlob(wavBlob);

            // Create preview URL for processed audio
            if (audioUrl) {
              URL.revokeObjectURL(audioUrl);
            }
            const processedUrl = URL.createObjectURL(wavBlob);
            setAudioUrl(processedUrl);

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

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
    // Don't auto-process, just update the speed value
  }, []);

  const handleProcess = useCallback(async () => {
    if (!file) {
      toast.error("Please select an audio file first");
      return;
    }

    setIsProcessing(true);
    setProcessedBlob(null); // Clear previous result

    try {
      await processAudio(file, speed);
      toast.success(`Audio processed at ${speed}x speed`);
    } catch (error) {
      toast.error("Failed to process audio");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  }, [file, speed, processAudio]);

  const togglePlayback = useCallback(() => {
    if (!audioUrl) return;

    if (!audioRef.current) {
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => {
        setIsPlaying(false);
        audioRef.current = null;
      };
    }

    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play();
      setIsPlaying(true);
    }
  }, [audioUrl, isPlaying]);

  const downloadProcessed = useCallback(() => {
    if (!processedBlob) {
      toast.error("No processed file available");
      return;
    }

    const url = URL.createObjectURL(processedBlob);
    const a = document.createElement("a");
    a.href = url;
    const baseName = file?.name.split(".")[0] || "audio";
    a.download = `${baseName}-${speed}x.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Download started");
  }, [processedBlob, file, speed]);

  const reset = useCallback(() => {
    setSpeed(1.0);
  }, []);

  const clearFile = useCallback(() => {
    setFile(null);
    setProcessedBlob(null);
    setOriginalDuration(null);
    setSpeed(1.0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
    }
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

  const newDuration =
    originalDuration && speed ? originalDuration / speed : null;

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Zap className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Audio Speed Changer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Change the playback speed of audio files
            </p>
          </div>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>How It Works</AlertTitle>
            <AlertDescription>
              Upload an audio file and adjust its playback speed. You can
              preview the result and download the modified audio file. The speed
              can be adjusted from 0.5x (half speed) to 2.0x (double speed).
            </AlertDescription>
          </Alert>

          {/* Upload Area */}
          {!file && (
            <FileUploader
              onFilesSelected={handleFileSelect}
              accept={SUPPORTED_INPUT_FORMATS}
              multiple={false}
              title="Upload Audio File"
              description="Select an audio file to change its playback speed"
              helperText="Supports MP3, WAV, OGG, AAC, FLAC, M4A, WebM, Opus"
              wrapped
            />
          )}

          {/* Speed Controls */}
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
                      <Label className="text-muted-foreground">
                        Original Duration
                      </Label>
                      <p className="font-medium">
                        {originalDuration
                          ? formatDuration(originalDuration)
                          : "Unknown"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">
                        New Duration ({speed}x)
                      </Label>
                      <p className="font-medium">
                        {newDuration ? formatDuration(newDuration) : "Unknown"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Speed Control */}
              <Card>
                <CardHeader>
                  <CardTitle>Speed Control</CardTitle>
                  <CardDescription>
                    Adjust the playback speed of your audio file
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Speed Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>Playback Speed</Label>
                      <Badge variant="outline" className="text-lg font-bold">
                        {speed.toFixed(2)}x
                      </Badge>
                    </div>
                    <Slider
                      value={[speed]}
                      onValueChange={(values) => handleSpeedChange(values[0])}
                      min={0.5}
                      max={2.0}
                      step={0.01}
                      disabled={isProcessing}
                      className="mb-4"
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>0.5x (Slow)</span>
                      <span>1.0x (Normal)</span>
                      <span>2.0x (Fast)</span>
                    </div>
                  </div>

                  {/* Manual Input */}
                  <div>
                    <Label htmlFor="speed-input">Speed Value</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        id="speed-input"
                        type="number"
                        min="0.5"
                        max="2.0"
                        step="0.01"
                        value={speed}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value);
                          if (!isNaN(value) && value >= 0.5 && value <= 2.0) {
                            handleSpeedChange(value);
                          }
                        }}
                        className="w-32"
                      />
                      <Button onClick={reset} variant="outline" size="sm">
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Reset to 1.0x
                      </Button>
                    </div>
                  </div>

                  {/* Speed Presets */}
                  <div>
                    <Label className="mb-2 block">Quick Presets</Label>
                    <div className="flex flex-wrap gap-2">
                      {SPEED_PRESETS.map((preset) => (
                        <Button
                          key={preset}
                          variant={speed === preset ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleSpeedChange(preset)}
                          disabled={isProcessing}
                        >
                          {preset}x
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Process Button */}
                  <div className="pt-4 border-t">
                    <Button
                      onClick={handleProcess}
                      disabled={isProcessing || !file}
                      className="w-full"
                      size="lg"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <PlayCircle className="h-5 w-5 mr-2" />
                          Process Audio at {speed.toFixed(2)}x
                        </>
                      )}
                    </Button>
                  </div>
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
                          {file.name.split(".")[0]}-{speed}x.wav
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(processedBlob.size)} •{" "}
                          {newDuration
                            ? formatDuration(newDuration)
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
