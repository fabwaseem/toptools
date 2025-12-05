"use client";

import { useState, useEffect } from "react";
import { FileText, Plus, Trash2, Edit2, Save, X, Copy } from "lucide-react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export function QuickNoteTaker() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("quickNotes");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setNotes(
          parsed.map((n: any) => ({
            ...n,
            createdAt: new Date(n.createdAt),
            updatedAt: new Date(n.updatedAt),
          }))
        );
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(
        "quickNotes",
        JSON.stringify(notes)
      );
    }
  }, [notes]);

  const createNote = () => {
    const note: Note = {
      id: Date.now().toString(),
      title: "Untitled Note",
      content: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setNotes([note, ...notes]);
    setSelectedNote(note);
    setTitle(note.title);
    setContent(note.content);
    setIsEditing(true);
    toast.success("New note created");
  };

  const selectNote = (note: Note) => {
    setSelectedNote(note);
    setTitle(note.title);
    setContent(note.content);
    setIsEditing(false);
  };

  const saveNote = () => {
    if (!selectedNote) return;

    const updated = notes.map((n) =>
      n.id === selectedNote.id
        ? {
            ...n,
            title: title.trim() || "Untitled Note",
            content: content.trim(),
            updatedAt: new Date(),
          }
        : n
    );
    setNotes(updated);
    setSelectedNote(updated.find((n) => n.id === selectedNote.id) || null);
    setIsEditing(false);
    toast.success("Note saved");
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
    if (selectedNote?.id === id) {
      setSelectedNote(null);
      setTitle("");
      setContent("");
    }
    toast.success("Note deleted");
  };

  const copyNote = async () => {
    if (!selectedNote) return;
    const text = `${selectedNote.title}\n\n${selectedNote.content}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Note copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleString();
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <FileText className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Quick Note Taker
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Take and organize quick notes
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Notes List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Notes</CardTitle>
                  <Button onClick={createNote} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription>{notes.length} notes</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  {notes.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No notes yet</p>
                      <Button onClick={createNote} variant="outline" className="mt-4">
                        Create Note
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {notes.map((note) => (
                        <div
                          key={note.id}
                          onClick={() => selectNote(note)}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            selectedNote?.id === note.id
                              ? "bg-primary/10 border-primary"
                              : "hover:bg-muted/50"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{note.title}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {formatDate(note.updatedAt)}
                              </p>
                            </div>
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNote(note.id);
                              }}
                              size="icon"
                              variant="ghost"
                              className="h-6 w-6"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Note Editor */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {selectedNote ? (isEditing ? "Editing Note" : "View Note") : "No Note Selected"}
                  </CardTitle>
                  {selectedNote && (
                    <div className="flex gap-2">
                      {!isEditing ? (
                        <>
                          <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                            <Edit2 className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                          <Button onClick={copyNote} variant="outline" size="sm">
                            <Copy className="h-4 w-4 mr-2" />
                            Copy
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button onClick={saveNote} size="sm">
                            <Save className="h-4 w-4 mr-2" />
                            Save
                          </Button>
                          <Button
                            onClick={() => {
                              setIsEditing(false);
                              if (selectedNote) {
                                setTitle(selectedNote.title);
                                setContent(selectedNote.content);
                              }
                            }}
                            variant="outline"
                            size="sm"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {selectedNote ? (
                  <div className="space-y-4">
                    {isEditing ? (
                      <>
                        <Input
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Note title..."
                          className="text-lg font-semibold"
                        />
                        <Textarea
                          value={content}
                          onChange={(e) => setContent(e.target.value)}
                          placeholder="Note content..."
                          className="min-h-[400px]"
                        />
                      </>
                    ) : (
                      <>
                        <h2 className="text-2xl font-bold">{selectedNote.title}</h2>
                        <div className="text-sm text-muted-foreground">
                          Created: {formatDate(selectedNote.createdAt)}
                          {selectedNote.updatedAt.getTime() !== selectedNote.createdAt.getTime() && (
                            <> • Updated: {formatDate(selectedNote.updatedAt)}</>
                          )}
                        </div>
                        <div className="prose max-w-none">
                          <p className="whitespace-pre-wrap">{selectedNote.content || "(empty)"}</p>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select a note or create a new one</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
