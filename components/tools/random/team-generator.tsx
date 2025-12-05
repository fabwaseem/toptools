"use client";

import { useState } from "react";
import { Users, Shuffle, Copy, Check, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

interface Team {
  name: string;
  members: string[];
}

export function TeamGenerator() {
  const [names, setNames] = useState("");
  const [teamCount, setTeamCount] = useState(2);
  const [teams, setTeams] = useState<Team[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const generateTeams = () => {
    const nameList = names
      .split("\n")
      .map((n) => n.trim())
      .filter((n) => n);

    if (nameList.length < teamCount) {
      toast.error("Not enough people for the number of teams");
      return;
    }

    // Shuffle the names
    const shuffled = [...nameList].sort(() => Math.random() - 0.5);

    // Distribute into teams
    const newTeams: Team[] = Array.from({ length: teamCount }, (_, i) => ({
      name: `Team ${i + 1}`,
      members: [],
    }));

    shuffled.forEach((name, index) => {
      newTeams[index % teamCount].members.push(name);
    });

    setTeams(newTeams);
    toast.success(`Created ${teamCount} teams`);
  };

  const reshuffleTeams = () => {
    generateTeams();
  };

  const copyTeam = async (index: number) => {
    const team = teams[index];
    const text = `${team.name}:\n${team.members.join("\n")}`;
    await navigator.clipboard.writeText(text);
    setCopied(index);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAllTeams = async () => {
    const text = teams
      .map((team) => `${team.name}:\n${team.members.join("\n")}`)
      .join("\n\n");
    await navigator.clipboard.writeText(text);
    toast.success("All teams copied");
  };

  const clear = () => {
    setNames("");
    setTeams([]);
  };

  const loadSample = () => {
    setNames(
      "Alice\nBob\nCharlie\nDiana\nEve\nFrank\nGrace\nHenry\nIvy\nJack\nKate\nLiam"
    );
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Names (one per line)</Label>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={loadSample}>
                      Sample
                    </Button>
                    <Button variant="ghost" size="sm" onClick={clear}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={names}
                  onChange={(e) => setNames(e.target.value)}
                  placeholder="Enter names, one per line...

Alice
Bob
Charlie
Diana"
                  className="min-h-[200px]"
                />

                <div className="flex flex-wrap items-end gap-4">
                  <div>
                    <Label htmlFor="teamCount">Number of Teams</Label>
                    <Input
                      id="teamCount"
                      type="number"
                      min={2}
                      max={20}
                      value={teamCount}
                      onChange={(e) =>
                        setTeamCount(
                          Math.max(
                            2,
                            Math.min(20, parseInt(e.target.value) || 2)
                          )
                        )
                      }
                      className="w-24 mt-1"
                    />
                  </div>
                  <Button onClick={generateTeams}>
                    <Shuffle className="h-4 w-4 mr-2" />
                    Generate Teams
                  </Button>
                  {teams.length > 0 && (
                    <Button variant="outline" onClick={reshuffleTeams}>
                      <Shuffle className="h-4 w-4 mr-2" />
                      Reshuffle
                    </Button>
                  )}
                </div>

                {names && (
                  <p className="text-sm text-muted-foreground">
                    {names.split("\n").filter((n) => n.trim()).length} people
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Teams */}
          {teams.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Generated Teams</h2>
                <Button variant="outline" size="sm" onClick={copyAllTeams}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy All
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {teams.map((team, index) => (
                  <Card key={index}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{team.name}</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyTeam(index)}
                        >
                          {copied === index ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {team.members.length} members
                      </span>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1">
                        {team.members.map((member, memberIndex) => (
                          <li
                            key={memberIndex}
                            className="flex items-center gap-2 p-2 bg-muted rounded"
                          >
                            <span className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium">
                              {memberIndex + 1}
                            </span>
                            {member}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
