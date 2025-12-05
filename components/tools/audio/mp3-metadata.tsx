"use client";

import { useState, useCallback, useRef } from "react";
import {
  Upload,
  Download,
  Music,
  Loader2,
  Save,
  Trash2,
  Info,
  Edit2,
  X,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MP3Tags {
  title?: string;
  artist?: string;
  album?: string;
  year?: string;
  genre?: string;
  track?: string;
  comment?: string;
  albumArtist?: string;
  composer?: string;
  disc?: string;
  picture?: {
    data: ArrayBuffer;
    format: string;
    description: string;
  } | null;
}

interface FileInfo {
  name: string;
  size: number;
  duration: number | null;
}

const COMMON_GENRES = [
  "Blues",
  "Classic Rock",
  "Country",
  "Dance",
  "Disco",
  "Funk",
  "Grunge",
  "Hip-Hop",
  "Jazz",
  "Metal",
  "New Age",
  "Oldies",
  "Other",
  "Pop",
  "R&B",
  "Rap",
  "Reggae",
  "Rock",
  "Techno",
  "Industrial",
  "Alternative",
  "Ska",
  "Death Metal",
  "Pranks",
  "Soundtrack",
  "Euro-Techno",
  "Ambient",
  "Trip-Hop",
  "Vocal",
  "Jazz+Funk",
  "Fusion",
  "Trance",
  "Classical",
  "Instrumental",
  "Acid",
  "House",
  "Game",
  "Sound Clip",
  "Gospel",
  "Noise",
  "AlternRock",
  "Bass",
  "Soul",
  "Punk",
  "Space",
  "Meditative",
  "Instrumental Pop",
  "Instrumental Rock",
  "Ethnic",
  "Gothic",
  "Darkwave",
  "Techno-Industrial",
  "Electronic",
  "Pop-Folk",
  "Eurodance",
  "Dream",
  "Southern Rock",
  "Comedy",
  "Cult",
  "Gangsta",
  "Top 40",
  "Christian Rap",
  "Pop/Funk",
  "Jungle",
  "Native American",
  "Cabaret",
  "New Wave",
  "Psychadelic",
  "Rave",
  "Showtunes",
  "Trailer",
  "Lo-Fi",
  "Tribal",
  "Acid Punk",
  "Acid Jazz",
  "Polka",
  "Retro",
  "Musical",
  "Rock & Roll",
  "Hard Rock",
];

export function MP3TagEditor() {
  const [file, setFile] = useState<File | null>(null);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [tags, setTags] = useState<MP3Tags>({});
  const [originalTags, setOriginalTags] = useState<MP3Tags>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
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

  // Basic ID3v2 tag reader
  const readID3Tags = useCallback(async (file: File): Promise<MP3Tags> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const view = new DataView(arrayBuffer);
          const tags: MP3Tags = {};

          // Look for ID3v2 tag (starts with "ID3")
          let offset = 0;
          if (
            view.getUint8(0) === 0x49 &&
            view.getUint8(1) === 0x44 &&
            view.getUint8(2) === 0x33
          ) {
            // ID3v2 found
            const version = view.getUint8(3);
            const revision = view.getUint8(4);
            const flags = view.getUint8(5);
            const size =
              (view.getUint8(6) << 21) |
              (view.getUint8(7) << 14) |
              (view.getUint8(8) << 7) |
              view.getUint8(9);

            offset = 10;

            // Read frames (simplified - only reads common text frames)
            while (offset < size + 10 && offset < arrayBuffer.byteLength - 10) {
              const frameId = String.fromCharCode(
                view.getUint8(offset),
                view.getUint8(offset + 1),
                view.getUint8(offset + 2),
                view.getUint8(offset + 3)
              );

              const frameSize =
                (view.getUint8(offset + 4) << 24) |
                (view.getUint8(offset + 5) << 16) |
                (view.getUint8(offset + 6) << 8) |
                view.getUint8(offset + 7);

              if (frameSize === 0 || frameSize > arrayBuffer.byteLength) break;

              const frameFlags = view.getUint16(offset + 8);
              let frameDataStart = offset + 10;

              // Skip encoding byte for text frames
              if (
                frameId.startsWith("T") &&
                frameDataStart < arrayBuffer.byteLength
              ) {
                frameDataStart += 1; // Skip encoding byte
                const textData = new Uint8Array(
                  arrayBuffer,
                  frameDataStart,
                  frameSize - 1
                );
                const text = new TextDecoder("utf-8")
                  .decode(textData)
                  .replace(/\0/g, "")
                  .trim();

                switch (frameId) {
                  case "TIT2":
                    tags.title = text;
                    break;
                  case "TPE1":
                    tags.artist = text;
                    break;
                  case "TALB":
                    tags.album = text;
                    break;
                  case "TDRC":
                  case "TYER":
                    tags.year = text;
                    break;
                  case "TCON":
                    tags.genre = text;
                    break;
                  case "TRCK":
                    tags.track = text;
                    break;
                  case "COMM":
                    tags.comment = text;
                    break;
                  case "TPE2":
                    tags.albumArtist = text;
                    break;
                  case "TCOM":
                    tags.composer = text;
                    break;
                  case "TPOS":
                    tags.disc = text;
                    break;
                }
              }

              offset += 10 + frameSize;
            }
          }

          resolve(tags);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }, []);

  const handleFileSelect = useCallback(
    async (selectedFile: File) => {
      if (!selectedFile.type.includes("audio/mpeg") && !selectedFile.name.toLowerCase().endsWith(".mp3")) {
        toast.error("Please select a valid MP3 file");
        return;
      }

      setIsLoading(true);
      setFile(selectedFile);

      try {
        const duration = await getAudioDuration(selectedFile);
        setFileInfo({
          name: selectedFile.name,
          size: selectedFile.size,
          duration,
        });

        const readTags = await readID3Tags(selectedFile);
        setTags(readTags);
        setOriginalTags({ ...readTags });
        toast.success("MP3 file loaded successfully");
      } catch (error) {
        toast.error("Failed to load MP3 file");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    },
    [getAudioDuration, readID3Tags]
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

  const updateTag = useCallback((key: keyof MP3Tags, value: string) => {
    setTags((prev) => ({ ...prev, [key]: value }));
  }, []);

  const saveTags = useCallback(async () => {
    if (!file) {
      toast.error("No file selected");
      return;
    }

    setIsSaving(true);
    try {
      // Note: Writing ID3 tags in the browser is complex and requires server-side processing
      // For now, we'll show a message that this feature requires server-side support
      toast.success(
        "Tag writing requires server-side processing. The tags have been prepared but not saved to the file."
      );

      // In a production environment, you would send the file and tags to a server
      // that uses a library like 'node-id3' or 'music-metadata' to write the tags

      // For demonstration, we'll create a JSON export of the tags
      const tagsJson = JSON.stringify(tags, null, 2);
      const blob = new Blob([tagsJson], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${file.name.replace(/\.mp3$/i, "")}-tags.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Tags exported as JSON (server-side writing required for MP3)");
    } catch (error) {
      toast.error("Failed to save tags");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  }, [file, tags]);

  const resetTags = useCallback(() => {
    setTags({ ...originalTags });
    toast.success("Tags reset to original values");
  }, [originalTags]);

  const clearFile = useCallback(() => {
    setFile(null);
    setFileInfo(null);
    setTags({});
    setOriginalTags({});
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.success("File cleared");
  }, []);

  const hasChanges = JSON.stringify(tags) !== JSON.stringify(originalTags);

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Music className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                MP3 Tag Editor
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              View and edit ID3 tags in MP3 files
            </p>
          </div>

          {/* Info Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Browser Limitations</AlertTitle>
            <AlertDescription>
              This tool can read ID3 tags from MP3 files. Writing tags back to
              MP3 files requires server-side processing with specialized
              libraries. Currently, edited tags can be exported as JSON. For
              full tag writing functionality, server-side support is recommended.
            </AlertDescription>
          </Alert>

          {/* Upload Area */}
          {!file && (
            <Card>
              <CardHeader>
                <CardTitle>Upload MP3 File</CardTitle>
                <CardDescription>
                  Select an MP3 file to view and edit its metadata tags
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
                    accept="audio/mpeg,.mp3"
                    onChange={(e) =>
                      e.target.files?.[0] && handleFileSelect(e.target.files[0])
                    }
                    className="hidden"
                  />
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">
                    Drag and drop an MP3 file here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Supports MP3 files with ID3v2 tags
                  </p>
                  <Button onClick={() => fileInputRef.current?.click()}>
                    Select MP3 File
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* File Info and Tags */}
          {file && fileInfo && (
            <>
              {/* File Info */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>File Information</CardTitle>
                      <CardDescription>{fileInfo.name}</CardDescription>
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
                      <p className="font-medium">{formatFileSize(fileInfo.size)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Duration</Label>
                      <p className="font-medium">
                        {fileInfo.duration
                          ? formatDuration(fileInfo.duration)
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

              {/* Tags Editor */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>ID3 Tags</CardTitle>
                      <CardDescription>
                        Edit the metadata tags for this MP3 file
                      </CardDescription>
                    </div>
                    {hasChanges && (
                      <div className="flex gap-2">
                        <Button onClick={resetTags} variant="outline" size="sm">
                          <X className="h-4 w-4 mr-2" />
                          Reset
                        </Button>
                        <Button onClick={saveTags} disabled={isSaving} size="sm">
                          {isSaving ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4 mr-2" />
                              Save Tags
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="basic" className="w-full">
                    <TabsList>
                      <TabsTrigger value="basic">Basic</TabsTrigger>
                      <TabsTrigger value="advanced">Advanced</TabsTrigger>
                    </TabsList>

                    <TabsContent value="basic" className="space-y-4 mt-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="title">Title</Label>
                          <Input
                            id="title"
                            value={tags.title || ""}
                            onChange={(e) => updateTag("title", e.target.value)}
                            placeholder="Song title"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="artist">Artist</Label>
                          <Input
                            id="artist"
                            value={tags.artist || ""}
                            onChange={(e) => updateTag("artist", e.target.value)}
                            placeholder="Artist name"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="album">Album</Label>
                          <Input
                            id="album"
                            value={tags.album || ""}
                            onChange={(e) => updateTag("album", e.target.value)}
                            placeholder="Album name"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="year">Year</Label>
                          <Input
                            id="year"
                            value={tags.year || ""}
                            onChange={(e) => updateTag("year", e.target.value)}
                            placeholder="2024"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="genre">Genre</Label>
                          <Input
                            id="genre"
                            value={tags.genre || ""}
                            onChange={(e) => updateTag("genre", e.target.value)}
                            placeholder="Rock, Pop, Jazz..."
                            list="genres"
                            className="mt-1"
                          />
                          <datalist id="genres">
                            {COMMON_GENRES.map((genre) => (
                              <option key={genre} value={genre} />
                            ))}
                          </datalist>
                        </div>
                        <div>
                          <Label htmlFor="track">Track Number</Label>
                          <Input
                            id="track"
                            value={tags.track || ""}
                            onChange={(e) => updateTag("track", e.target.value)}
                            placeholder="1"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="comment">Comment</Label>
                        <Textarea
                          id="comment"
                          value={tags.comment || ""}
                          onChange={(e) => updateTag("comment", e.target.value)}
                          placeholder="Additional comments..."
                          className="mt-1"
                          rows={3}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="advanced" className="space-y-4 mt-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="albumArtist">Album Artist</Label>
                          <Input
                            id="albumArtist"
                            value={tags.albumArtist || ""}
                            onChange={(e) =>
                              updateTag("albumArtist", e.target.value)
                            }
                            placeholder="Album artist name"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="composer">Composer</Label>
                          <Input
                            id="composer"
                            value={tags.composer || ""}
                            onChange={(e) => updateTag("composer", e.target.value)}
                            placeholder="Composer name"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="disc">Disc Number</Label>
                          <Input
                            id="disc"
                            value={tags.disc || ""}
                            onChange={(e) => updateTag("disc", e.target.value)}
                            placeholder="1"
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>

                  {hasChanges && (
                    <div className="mt-4 p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        <Edit2 className="h-4 w-4 inline mr-1" />
                        You have unsaved changes. Click "Save Tags" to export
                        them.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {isLoading && (
            <Card>
              <CardContent className="py-12">
                <div className="flex flex-col items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Loading MP3 file...</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
