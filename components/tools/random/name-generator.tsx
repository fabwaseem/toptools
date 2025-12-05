"use client";

import { useState } from "react";
import { UserPlus, RefreshCw, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FIRST_NAMES = {
  male: [
    "James",
    "John",
    "Robert",
    "Michael",
    "William",
    "David",
    "Richard",
    "Joseph",
    "Thomas",
    "Charles",
    "Christopher",
    "Daniel",
    "Matthew",
    "Anthony",
    "Mark",
    "Donald",
    "Steven",
    "Paul",
    "Andrew",
    "Joshua",
    "Kenneth",
    "Kevin",
    "Brian",
    "George",
    "Timothy",
    "Ronald",
    "Edward",
    "Jason",
    "Jeffrey",
    "Ryan",
    "Jacob",
    "Gary",
    "Nicholas",
    "Eric",
    "Jonathan",
    "Stephen",
    "Larry",
    "Justin",
    "Scott",
    "Brandon",
  ],
  female: [
    "Mary",
    "Patricia",
    "Jennifer",
    "Linda",
    "Barbara",
    "Elizabeth",
    "Susan",
    "Jessica",
    "Sarah",
    "Karen",
    "Lisa",
    "Nancy",
    "Betty",
    "Margaret",
    "Sandra",
    "Ashley",
    "Kimberly",
    "Emily",
    "Donna",
    "Michelle",
    "Dorothy",
    "Carol",
    "Amanda",
    "Melissa",
    "Deborah",
    "Stephanie",
    "Rebecca",
    "Sharon",
    "Laura",
    "Cynthia",
    "Kathleen",
    "Amy",
    "Angela",
    "Shirley",
    "Anna",
    "Brenda",
    "Pamela",
    "Emma",
    "Nicole",
    "Helen",
  ],
  neutral: [
    "Alex",
    "Jordan",
    "Taylor",
    "Morgan",
    "Casey",
    "Riley",
    "Quinn",
    "Avery",
    "Sage",
    "Phoenix",
    "River",
    "Skyler",
    "Cameron",
    "Drew",
    "Jamie",
    "Reese",
    "Finley",
    "Blake",
    "Hayden",
    "Parker",
    "Charlie",
    "Rowan",
    "Emerson",
    "Kennedy",
    "Peyton",
    "Rory",
    "Sydney",
    "Logan",
    "Kai",
    "Elliot",
  ],
};

const LAST_NAMES = [
  "Smith",
  "Johnson",
  "Williams",
  "Brown",
  "Jones",
  "Garcia",
  "Miller",
  "Davis",
  "Rodriguez",
  "Martinez",
  "Hernandez",
  "Lopez",
  "Gonzalez",
  "Wilson",
  "Anderson",
  "Thomas",
  "Taylor",
  "Moore",
  "Jackson",
  "Martin",
  "Lee",
  "Perez",
  "Thompson",
  "White",
  "Harris",
  "Sanchez",
  "Clark",
  "Ramirez",
  "Lewis",
  "Robinson",
  "Walker",
  "Young",
  "Allen",
  "King",
  "Wright",
  "Scott",
  "Torres",
  "Nguyen",
  "Hill",
  "Flores",
  "Green",
  "Adams",
  "Nelson",
  "Baker",
  "Hall",
  "Rivera",
  "Campbell",
  "Mitchell",
  "Carter",
  "Roberts",
];

const PROJECT_PREFIXES = [
  "Swift",
  "Rapid",
  "Pixel",
  "Cloud",
  "Byte",
  "Spark",
  "Nova",
  "Zen",
  "Echo",
  "Flux",
  "Prism",
  "Apex",
  "Core",
  "Neo",
  "Quantum",
  "Alpha",
  "Beta",
  "Gamma",
  "Delta",
  "Omega",
  "Cyber",
  "Tech",
  "Data",
  "Smart",
  "Fast",
];
const PROJECT_SUFFIXES = [
  "Hub",
  "Flow",
  "Lab",
  "Box",
  "Space",
  "Base",
  "Link",
  "Wave",
  "Mind",
  "Forge",
  "Works",
  "Sync",
  "Stack",
  "Lens",
  "Path",
  "Vault",
  "Gate",
  "Bridge",
  "Port",
  "Net",
  "App",
  "Pro",
  "Plus",
  "Go",
  "AI",
];

const FANTASY_FIRST = [
  "Aldric",
  "Bran",
  "Cedric",
  "Darian",
  "Eldric",
  "Faelan",
  "Gideon",
  "Hadrian",
  "Isolde",
  "Jareth",
  "Kael",
  "Lyra",
  "Morgana",
  "Nyx",
  "Orion",
  "Phoenix",
  "Quinn",
  "Rowan",
  "Seraphina",
  "Thalia",
  "Ulric",
  "Valeria",
  "Wren",
  "Xander",
  "Yara",
  "Zephyr",
  "Aria",
  "Brynn",
  "Cira",
  "Draven",
];
const FANTASY_LAST = [
  "Shadowmere",
  "Stormwind",
  "Brightblade",
  "Darkwood",
  "Fireforge",
  "Frostborn",
  "Goldleaf",
  "Ironheart",
  "Moonwhisper",
  "Nightshade",
  "Oakenshield",
  "Ravenscroft",
  "Silverstream",
  "Starfall",
  "Sunfire",
  "Thornwood",
  "Wildwood",
  "Winterbourne",
  "Ashford",
  "Blackthorn",
];

type NameType = "person" | "project" | "fantasy" | "username";
type Gender = "male" | "female" | "neutral" | "any";

export function NameGenerator() {
  const [nameType, setNameType] = useState<NameType>("person");
  const [gender, setGender] = useState<Gender>("any");
  const [count, setCount] = useState(5);
  const [names, setNames] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const generateNames = () => {
    const generated: string[] = [];

    for (let i = 0; i < count; i++) {
      generated.push(generateSingleName());
    }

    setNames(generated);
    toast.success(`Generated ${count} names`);
  };

  const generateSingleName = (): string => {
    switch (nameType) {
      case "person": {
        let firstNamePool: string[];
        if (gender === "any") {
          const pools = [
            FIRST_NAMES.male,
            FIRST_NAMES.female,
            FIRST_NAMES.neutral,
          ];
          firstNamePool = pools[Math.floor(Math.random() * pools.length)];
        } else {
          firstNamePool = FIRST_NAMES[gender];
        }
        const firstName =
          firstNamePool[Math.floor(Math.random() * firstNamePool.length)];
        const lastName =
          LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
        return `${firstName} ${lastName}`;
      }
      case "project": {
        const prefix =
          PROJECT_PREFIXES[Math.floor(Math.random() * PROJECT_PREFIXES.length)];
        const suffix =
          PROJECT_SUFFIXES[Math.floor(Math.random() * PROJECT_SUFFIXES.length)];
        return `${prefix}${suffix}`;
      }
      case "fantasy": {
        const first =
          FANTASY_FIRST[Math.floor(Math.random() * FANTASY_FIRST.length)];
        const last =
          FANTASY_LAST[Math.floor(Math.random() * FANTASY_LAST.length)];
        return `${first} ${last}`;
      }
      case "username": {
        const adjectives = [
          "Cool",
          "Fast",
          "Smart",
          "Epic",
          "Pro",
          "Mega",
          "Ultra",
          "Super",
          "Dark",
          "Light",
          "Fire",
          "Ice",
          "Thunder",
          "Shadow",
          "Golden",
          "Silver",
          "Cosmic",
          "Ninja",
          "Cyber",
          "Tech",
        ];
        const nouns = [
          "Wolf",
          "Tiger",
          "Dragon",
          "Phoenix",
          "Eagle",
          "Hawk",
          "Lion",
          "Bear",
          "Fox",
          "Raven",
          "Storm",
          "Star",
          "Moon",
          "Sun",
          "Knight",
          "Wizard",
          "Samurai",
          "Warrior",
          "Hunter",
          "Gamer",
        ];
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        const num = Math.floor(Math.random() * 1000);
        return `${adj}${noun}${num}`;
      }
    }
  };

  const copyName = async (index: number) => {
    await navigator.clipboard.writeText(names[index]);
    setCopied(index);
    toast.success("Copied");
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = async () => {
    await navigator.clipboard.writeText(names.join("\n"));
    toast.success("All names copied");
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label>Name Type</Label>
                  <Select
                    value={nameType}
                    onValueChange={(v) => setNameType(v as NameType)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="person">Person Names</SelectItem>
                      <SelectItem value="project">Project Names</SelectItem>
                      <SelectItem value="fantasy">Fantasy Names</SelectItem>
                      <SelectItem value="username">Usernames</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {nameType === "person" && (
                  <div>
                    <Label>Gender</Label>
                    <Select
                      value={gender}
                      onValueChange={(v) => setGender(v as Gender)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="neutral">Neutral</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label htmlFor="count">Count</Label>
                  <Input
                    id="count"
                    type="number"
                    min={1}
                    max={50}
                    value={count}
                    onChange={(e) =>
                      setCount(
                        Math.max(1, Math.min(50, parseInt(e.target.value) || 1))
                      )
                    }
                    className="mt-1"
                  />
                </div>
              </div>

              <Button onClick={generateNames} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate Names
              </Button>
            </CardContent>
          </Card>

          {/* Generated Names */}
          {names.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Generated Names</CardTitle>
                  <Button variant="outline" size="sm" onClick={copyAll}>
                    <Copy className="h-4 w-4 mr-1" />
                    Copy All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2">
                  {names.map((name, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <span className="font-medium">{name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyName(index)}
                      >
                        {copied === index ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
