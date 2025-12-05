"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Download,
  Music,
  Loader2,
  Play,
  Pause,
  Trash2,
  Scissors,
  RotateCcw,
  SkipBack,
  SkipForward,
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

export function AudioTrimmer() {
  const [file, setFile] = useState<File | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [trimmedBlob, setTrimmedBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, "0")}.${ms
      .toString()
      .padStart(2, "0")}`;
  };

  const formatTimeSimple = (seconds: number): string => {
    return formatDuration(seconds);
  };

  const loadAudioFile = useCallback(async (audioFile: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const audioContext = new (window.AudioContext ||
            (window as any).webkitAudioContext)();
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const buffer = await audioContext.decodeAudioData(arrayBuffer);
          setAudioBuffer(buffer);
          const fileDuration = buffer.duration;
          setDuration(fileDuration);
          setEndTime(fileDuration);
          setStartTime(0);
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(audioFile);
    });
  }, []);

  const handleFileSelect = useCallback(
    async (files: File[]) => {
      if (files.length === 0) {
        toast.error("Please select a valid audio file");
        return;
      }

      const selectedFile = files[0];
      setIsProcessing(true);
      setFile(selectedFile);
      setTrimmedBlob(null); // Clear any previous trimmed file

      try {
        await loadAudioFile(selectedFile);
        toast.success("Audio file loaded successfully");
      } catch (error) {
        toast.error("Failed to load audio file");
        console.error(error);
        setFile(null);
      } finally {
        setIsProcessing(false);
      }
    },
    [loadAudioFile]
  );

  const trimAudio = useCallback(async () => {
    if (!audioBuffer) {
      toast.error("No audio loaded");
      return;
    }

    if (startTime >= endTime) {
      toast.error("Start time must be less than end time");
      return;
    }

    setIsProcessing(true);

    try {
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      const sampleRate = audioBuffer.sampleRate;
      const startSample = Math.floor(startTime * sampleRate);
      const endSample = Math.floor(endTime * sampleRate);
      const length = endSample - startSample;

      // Create new buffer with trimmed audio
      const trimmedBuffer = audioContext.createBuffer(
        audioBuffer.numberOfChannels,
        length,
        sampleRate
      );

      // Copy the selected portion
      for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
        const originalData = audioBuffer.getChannelData(channel);
        const trimmedData = trimmedBuffer.getChannelData(channel);
        for (let i = 0; i < length; i++) {
          trimmedData[i] = originalData[startSample + i];
        }
      }

      // Convert to WAV
      const wavBlob = audioBufferToWAV(trimmedBuffer);
      setTrimmedBlob(wavBlob);

      // Create preview URL
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }

      const url = URL.createObjectURL(wavBlob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };

      toast.success("Audio trimmed successfully");
    } catch (error) {
      toast.error("Failed to trim audio");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  }, [audioBuffer, startTime, endTime]);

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

  const togglePlayback = useCallback(() => {
    if (!audioRef.current && trimmedBlob) {
      const url = URL.createObjectURL(trimmedBlob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      };
      audio.play();
      setIsPlaying(true);

      // Update progress
      progressIntervalRef.current = setInterval(() => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime);
        }
      }, 100);
    } else if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      } else {
        audioRef.current.play();
        setIsPlaying(true);
        progressIntervalRef.current = setInterval(() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }, 100);
      }
    }
  }, [trimmedBlob, isPlaying]);

  const seekToStart = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
    }
  }, []);

  const seekToEnd = useCallback(() => {
    if (audioRef.current && trimmedBlob) {
      const trimmedDuration = endTime - startTime;
      audioRef.current.currentTime = trimmedDuration;
      setCurrentTime(trimmedDuration);
    }
  }, [startTime, endTime, trimmedBlob]);

  const downloadTrimmed = useCallback(() => {
    if (!trimmedBlob) {
      toast.error("No trimmed file available");
      return;
    }

    const url = URL.createObjectURL(trimmedBlob);
    const a = document.createElement("a");
    a.href = url;
    const baseName = file?.name.split(".")[0] || "audio";
    a.download = `${baseName}-trimmed.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Download started");
  }, [trimmedBlob, file]);

  const resetSelection = useCallback(() => {
    if (audioBuffer) {
      setStartTime(0);
      setEndTime(duration);
      setTrimmedBlob(null);
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
        setCurrentTime(0);
      }
    }
  }, [audioBuffer, duration]);

  const clearFile = useCallback(() => {
    setFile(null);
    setAudioBuffer(null);
    setStartTime(0);
    setEndTime(0);
    setDuration(0);
    setTrimmedBlob(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
      setCurrentTime(0);
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    toast.success("File cleared");
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  const trimmedDuration = endTime - startTime;

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Scissors className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Audio Trimmer
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Cut and trim audio files to extract specific portions
            </p>
          </div>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>How It Works</AlertTitle>
            <AlertDescription>
              Upload an audio file and set the start and end times for the
              portion you want to keep. You can preview the trimmed audio and
              download it as a WAV file.
            </AlertDescription>
          </Alert>

          {/* Upload Area */}
          {!file && (
            <FileUploader
              onFilesSelected={handleFileSelect}
              accept={SUPPORTED_INPUT_FORMATS}
              multiple={false}
              title="Upload Audio File"
              description="Select an audio file to trim"
              helperText="Supports MP3, WAV, OGG, AAC, FLAC, M4A, WebM, Opus"
              wrapped
            />
          )}

          {/* Trimmer Interface */}
          {file && audioBuffer && (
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
                        Total Duration
                      </Label>
                      <p className="font-medium">
                        {formatTimeSimple(duration)}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">
                        Trimmed Duration
                      </Label>
                      <p className="font-medium">
                        {formatTimeSimple(trimmedDuration)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Time Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>Select Trim Range</CardTitle>
                  <CardDescription>
                    Set the start and end times for the audio portion to keep
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Visual Timeline */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>0:00</span>
                      <span>{formatTimeSimple(duration)}</span>
                    </div>
                    <div className="relative h-4 bg-muted rounded-full">
                      <div
                        className="absolute h-full bg-primary/30 rounded-full"
                        style={{
                          left: `${(startTime / duration) * 100}%`,
                          width: `${((endTime - startTime) / duration) * 100}%`,
                        }}
                      />
                      <div
                        className="absolute top-0 w-1 h-full bg-primary cursor-pointer"
                        style={{ left: `${(startTime / duration) * 100}%` }}
                      />
                      <div
                        className="absolute top-0 w-1 h-full bg-primary cursor-pointer"
                        style={{ left: `${(endTime / duration) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Start Time */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>Start Time</Label>
                      <Badge variant="outline">{formatTime(startTime)}</Badge>
                    </div>
                    <Slider
                      value={[startTime]}
                      onValueChange={(values) => {
                        const newStart = values[0];
                        if (newStart < endTime) {
                          setStartTime(newStart);
                        }
                      }}
                      min={0}
                      max={duration}
                      step={0.01}
                      disabled={isProcessing}
                      className="mb-2"
                    />
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max={duration}
                        step="0.01"
                        value={startTime.toFixed(2)}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value);
                          if (!isNaN(value) && value >= 0 && value < endTime) {
                            setStartTime(value);
                          }
                        }}
                        className="w-32"
                      />
                      <Button
                        onClick={() => setStartTime(Math.max(0, startTime - 1))}
                        variant="outline"
                        size="sm"
                      >
                        -1s
                      </Button>
                      <Button
                        onClick={() =>
                          setStartTime(Math.min(endTime - 0.01, startTime + 1))
                        }
                        variant="outline"
                        size="sm"
                      >
                        +1s
                      </Button>
                    </div>
                  </div>

                  {/* End Time */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>End Time</Label>
                      <Badge variant="outline">{formatTime(endTime)}</Badge>
                    </div>
                    <Slider
                      value={[endTime]}
                      onValueChange={(values) => {
                        const newEnd = values[0];
                        if (newEnd > startTime) {
                          setEndTime(newEnd);
                        }
                      }}
                      min={0}
                      max={duration}
                      step={0.01}
                      disabled={isProcessing}
                      className="mb-2"
                    />
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max={duration}
                        step="0.01"
                        value={endTime.toFixed(2)}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value);
                          if (
                            !isNaN(value) &&
                            value > startTime &&
                            value <= duration
                          ) {
                            setEndTime(value);
                          }
                        }}
                        className="w-32"
                      />
                      <Button
                        onClick={() =>
                          setEndTime(Math.max(startTime + 0.01, endTime - 1))
                        }
                        variant="outline"
                        size="sm"
                      >
                        -1s
                      </Button>
                      <Button
                        onClick={() =>
                          setEndTime(Math.min(duration, endTime + 1))
                        }
                        variant="outline"
                        size="sm"
                      >
                        +1s
                      </Button>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={trimAudio}
                      disabled={isProcessing || startTime >= endTime}
                      className="flex-1"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Trimming...
                        </>
                      ) : (
                        <>
                          <Scissors className="h-4 w-4 mr-2" />
                          Trim Audio
                        </>
                      )}
                    </Button>
                    <Button onClick={resetSelection} variant="outline">
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Reset
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Preview and Download */}
              {trimmedBlob && (
                <Card>
                  <CardHeader>
                    <CardTitle>Preview & Download</CardTitle>
                    <CardDescription>
                      Preview the trimmed audio and download it
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">
                          {file.name.split(".")[0]}-trimmed.wav
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(trimmedBlob.size)} •{" "}
                          {formatTimeSimple(trimmedDuration)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={seekToStart}
                          variant="outline"
                          size="sm"
                        >
                          <SkipBack className="h-4 w-4" />
                        </Button>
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
                        <Button onClick={seekToEnd} variant="outline" size="sm">
                          <SkipForward className="h-4 w-4" />
                        </Button>
                        <Button onClick={downloadTrimmed} size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {isPlaying && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{formatTime(currentTime)}</span>
                          <span>{formatTime(trimmedDuration)}</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{
                              width: `${
                                (currentTime / trimmedDuration) * 100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Loading State */}
          {isProcessing && !trimmedBlob && (
            <Card>
              <CardContent className="py-12">
                <div className="flex flex-col items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">
                    {file ? "Trimming audio..." : "Loading audio file..."}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
