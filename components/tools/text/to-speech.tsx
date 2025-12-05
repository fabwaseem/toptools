"use client";

import { useState, useRef, useEffect } from "react";
import { Volume2, Play, Pause, Square, Copy, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

const VOICES = [
  { value: "default", label: "Default" },
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "es-ES", label: "Spanish" },
  { value: "fr-FR", label: "French" },
  { value: "de-DE", label: "German" },
  { value: "it-IT", label: "Italian" },
  { value: "ja-JP", label: "Japanese" },
  { value: "ko-KR", label: "Korean" },
  { value: "zh-CN", label: "Chinese (Simplified)" },
];

export function TexttoSpeech() {
  const [text, setText] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState([1]);
  const [pitch, setPitch] = useState([1]);
  const [volume, setVolume] = useState([1]);
  const [voice, setVoice] = useState("default");
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      synthRef.current = window.speechSynthesis;
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);

      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      };

      window.speechSynthesis.onvoiceschanged = loadVoices;
      loadVoices();
    }
  }, []);

  const speak = () => {
    if (!text.trim()) {
      toast.error("Please enter text to speak");
      return;
    }

    if (!synthRef.current) {
      toast.error("Speech synthesis not supported in your browser");
      return;
    }

    // Stop any ongoing speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate[0];
    utterance.pitch = pitch[0];
    utterance.volume = volume[0];

    if (voice !== "default" && availableVoices.length > 0) {
      const selectedVoice = availableVoices.find((v) => v.lang === voice);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => {
      setIsPlaying(false);
      toast.error("Speech synthesis error");
    };

    synthRef.current.speak(utterance);
    toast.success("Playing audio");
  };

  const pause = () => {
    if (synthRef.current) {
      synthRef.current.pause();
      setIsPlaying(false);
      toast.success("Paused");
    }
  };

  const stop = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsPlaying(false);
      toast.success("Stopped");
    }
  };

  const copyText = async () => {
    if (!text.trim()) {
      toast.error("No text to copy");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Text copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setText("");
    stop();
    toast.success("Cleared");
  };

  const isSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Volume2 className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Text to Speech
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Convert text to spoken audio
            </p>
          </div>

          {!isSupported && (
            <Alert variant="destructive">
              <Info className="h-4 w-4" />
              <AlertTitle>Not Supported</AlertTitle>
              <AlertDescription>
                Your browser does not support the Web Speech API. Please use a modern browser like Chrome, Edge, or Safari.
              </AlertDescription>
            </Alert>
          )}

          {/* Text Input */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Text Input</CardTitle>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={copyText}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardDescription>Enter text to convert to speech</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text to speak..."
                className="min-h-[200px]"
              />
              <p className="text-xs text-muted-foreground mt-2">
                {text.length} characters
              </p>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Speech Settings</CardTitle>
              <CardDescription>Adjust voice and speech parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Voice Selection */}
              <div>
                <Label>Voice / Language</Label>
                <Select value={voice} onValueChange={setVoice}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VOICES.map((v) => (
                      <SelectItem key={v.value} value={v.value}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Rate */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Speed: {rate[0].toFixed(1)}x</Label>
                  <Badge variant="outline">{rate[0].toFixed(1)}</Badge>
                </div>
                <Slider
                  value={rate}
                  onValueChange={setRate}
                  min={0.5}
                  max={2}
                  step={0.1}
                  className="w-full"
                />
              </div>

              {/* Pitch */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Pitch: {pitch[0].toFixed(1)}</Label>
                  <Badge variant="outline">{pitch[0].toFixed(1)}</Badge>
                </div>
                <Slider
                  value={pitch}
                  onValueChange={setPitch}
                  min={0}
                  max={2}
                  step={0.1}
                  className="w-full"
                />
              </div>

              {/* Volume */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Volume: {Math.round(volume[0] * 100)}%</Label>
                  <Badge variant="outline">{Math.round(volume[0] * 100)}%</Badge>
                </div>
                <Slider
                  value={volume}
                  onValueChange={setVolume}
                  min={0}
                  max={1}
                  step={0.1}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <Card>
            <CardHeader>
              <CardTitle>Controls</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  onClick={speak}
                  disabled={!isSupported || isPlaying || !text.trim()}
                  className="flex-1"
                >
                  <Play className="h-4 w-4 mr-2" />
                  {isPlaying ? "Playing..." : "Play"}
                </Button>
                <Button
                  onClick={pause}
                  disabled={!isSupported || !isPlaying}
                  variant="outline"
                >
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </Button>
                <Button
                  onClick={stop}
                  disabled={!isSupported || !isPlaying}
                  variant="outline"
                >
                  <Square className="h-4 w-4 mr-2" />
                  Stop
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Info */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>About Text to Speech</AlertTitle>
            <AlertDescription>
              This tool uses the Web Speech API to convert text to speech. Voice availability depends on your browser and operating system. Adjust the speed, pitch, and volume to customize the speech output.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
