"use client";

import { useState } from "react";
import { Book, Plus, Trash2, RotateCw } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Flashcard {
  id: number;
  front: string;
  back: string;
}

export function FlashcardGenerator() {
  const [cards, setCards] = useState<Flashcard[]>([
    {
      id: 1,
      front: "What is React?",
      back: "A JavaScript library for building user interfaces",
    },
  ]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");

  const addCard = () => {
    if (!newFront.trim() || !newBack.trim()) {
      toast.error("Please fill in both sides");
      return;
    }
    setCards([...cards, { id: Date.now(), front: newFront, back: newBack }]);
    setNewFront("");
    setNewBack("");
    toast.success("Flashcard added");
  };

  const removeCard = (id: number) => {
    if (cards.length > 1) {
      setCards(cards.filter((c) => c.id !== id));
      if (currentIndex >= cards.length - 1) {
        setCurrentIndex(Math.max(0, currentIndex - 1));
      }
      toast.success("Flashcard removed");
    } else {
      toast.error("At least one card is required");
    }
  };

  const nextCard = () => {
    setCurrentIndex((currentIndex + 1) % cards.length);
    setIsFlipped(false);
  };

  const prevCard = () => {
    setCurrentIndex((currentIndex - 1 + cards.length) % cards.length);
    setIsFlipped(false);
  };

  const currentCard = cards[currentIndex];

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Book className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">Flashcards</h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Create and study flashcards
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Add New Card</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Front</Label>
                  <Textarea
                    value={newFront}
                    onChange={(e) => setNewFront(e.target.value)}
                    placeholder="Question or term"
                    className="mt-1"
                    rows={3}
                  />
                </div>
                <div>
                  <Label>Back</Label>
                  <Textarea
                    value={newBack}
                    onChange={(e) => setNewBack(e.target.value)}
                    placeholder="Answer or definition"
                    className="mt-1"
                    rows={3}
                  />
                </div>
                <Button onClick={addCard} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Card
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  Card {currentIndex + 1} of {cards.length}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className="min-h-[200px] p-6 rounded-lg border-2 border-dashed flex items-center justify-center cursor-pointer bg-muted hover:bg-muted/80 transition-colors"
                  onClick={() => setIsFlipped(!isFlipped)}
                >
                  <div className="text-center">
                    <RotateCw className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="font-medium">
                      {isFlipped ? currentCard?.back : currentCard?.front}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Click to flip
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={prevCard}
                    className="flex-1"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    onClick={nextCard}
                    className="flex-1"
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Cards</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {cards.map((card, index) => (
                  <div
                    key={card.id}
                    className="p-3 rounded border flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium">{card.front}</p>
                      <p className="text-xs text-muted-foreground">
                        {card.back}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCard(card.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
