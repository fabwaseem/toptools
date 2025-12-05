"use client";

import { useState, useMemo } from "react";
import { Calendar, Plus, Trash2, Globe, Clock } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface Participant {
  id: string;
  name: string;
  timezone: string;
}

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Dubai",
  "Australia/Sydney",
];

export function MeetingTimeFinder() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [participantName, setParticipantName] = useState("");
  const [participantTimezone, setParticipantTimezone] = useState("UTC");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTime, setMeetingTime] = useState("09:00");
  const [duration, setDuration] = useState("60");

  const addParticipant = () => {
    if (!participantName.trim()) {
      toast.error("Please enter a name");
      return;
    }

    const participant: Participant = {
      id: Date.now().toString(),
      name: participantName.trim(),
      timezone: participantTimezone,
    };

    setParticipants([...participants, participant]);
    setParticipantName("");
    setParticipantTimezone("UTC");
    toast.success("Participant added");
  };

  const removeParticipant = (id: string) => {
    setParticipants(participants.filter((p) => p.id !== id));
    toast.success("Participant removed");
  };

  const getTimeInTimezone = (date: string, time: string, timezone: string): string => {
    if (!date || !time) return "N/A";
    try {
      const localDate = new Date(`${date}T${time}:00`);
      return localDate.toLocaleString("en-US", {
        timeZone: timezone,
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Invalid";
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Calendar className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Meeting Time Finder
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Find best meeting times across timezones
            </p>
          </div>

          {/* Meeting Details */}
          <Card>
            <CardHeader>
              <CardTitle>Meeting Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="meeting-date">Date</Label>
                  <Input
                    id="meeting-date"
                    type="date"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="meeting-time">Time (Your Timezone)</Label>
                  <Input
                    id="meeting-time"
                    type="time"
                    value={meetingTime}
                    onChange={(e) => setMeetingTime(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  min="15"
                  step="15"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="60"
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Add Participant */}
          <Card>
            <CardHeader>
              <CardTitle>Add Participant</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="participant-name">Name</Label>
                  <Input
                    id="participant-name"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addParticipant()}
                    placeholder="Participant name..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="participant-timezone">Timezone</Label>
                  <Select value={participantTimezone} onValueChange={setParticipantTimezone}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz.replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={addParticipant} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Participant
              </Button>
            </CardContent>
          </Card>

          {/* Participants List */}
          {participants.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Participants</CardTitle>
                <CardDescription>
                  Meeting time in each participant's timezone
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {participants.map((participant) => (
                    <div
                      key={participant.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <p className="font-medium">{participant.name}</p>
                          <Badge variant="outline">{participant.timezone}</Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            {getTimeInTimezone(meetingDate, meetingTime, participant.timezone)}
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => removeParticipant(participant.id)}
                        size="icon"
                        variant="ghost"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {participants.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Add participants to see meeting times in their timezones
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
