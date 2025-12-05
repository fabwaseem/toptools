"use client";

import { useState, useMemo } from "react";
import { Database, Copy, RefreshCw, Trash2 } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const FIRST_NAMES = [
  "James", "Mary", "John", "Patricia", "Robert", "Jennifer",
  "Michael", "Linda", "William", "Elizabeth", "David", "Barbara",
  "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah",
  "Christopher", "Karen", "Daniel", "Nancy", "Matthew", "Lisa",
];

const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia",
  "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez",
  "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson",
  "Martin", "Lee", "Thompson", "White", "Harris", "Sanchez",
];

const DOMAINS = ["example.com", "test.com", "demo.org", "sample.net", "fake.io"];

const STREETS = [
  "Main St", "Oak Ave", "Park Rd", "Elm St", "Cedar Ln",
  "Maple Dr", "Pine St", "Washington Ave", "Lincoln Way", "Church St",
];

const CITIES = [
  "New York", "Los Angeles", "Chicago", "Houston", "Phoenix",
  "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose",
];

const STATES = [
  "NY", "CA", "IL", "TX", "AZ", "PA", "FL", "OH", "NC", "GA",
];

export function FakeDataGenerator() {
  const [dataType, setDataType] = useState<"name" | "email" | "address" | "phone" | "all">("name");
  const [count, setCount] = useState("1");
  const [generated, setGenerated] = useState<string[]>([]);

  const generateName = (): string => {
    const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    return `${first} ${last}`;
  };

  const generateEmail = (): string => {
    const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)].toLowerCase();
    const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)].toLowerCase();
    const domain = DOMAINS[Math.floor(Math.random() * DOMAINS.length)];
    const num = Math.floor(Math.random() * 1000);
    return `${first}.${last}${num}@${domain}`;
  };

  const generateAddress = (): string => {
    const streetNum = Math.floor(Math.random() * 9999) + 1;
    const street = STREETS[Math.floor(Math.random() * STREETS.length)];
    const city = CITIES[Math.floor(Math.random() * CITIES.length)];
    const state = STATES[Math.floor(Math.random() * STATES.length)];
    const zip = Math.floor(Math.random() * 90000) + 10000;
    return `${streetNum} ${street}, ${city}, ${state} ${zip}`;
  };

  const generatePhone = (): string => {
    const area = Math.floor(Math.random() * 800) + 200;
    const exchange = Math.floor(Math.random() * 800) + 200;
    const number = Math.floor(Math.random() * 10000);
    return `(${area}) ${exchange}-${String(number).padStart(4, "0")}`;
  };

  const generate = () => {
    const num = parseInt(count) || 1;
    const results: string[] = [];

    for (let i = 0; i < Math.min(num, 100); i++) {
      switch (dataType) {
        case "name":
          results.push(generateName());
          break;
        case "email":
          results.push(generateEmail());
          break;
        case "address":
          results.push(generateAddress());
          break;
        case "phone":
          results.push(generatePhone());
          break;
        case "all":
          results.push(
            `${generateName()}\n${generateEmail()}\n${generatePhone()}\n${generateAddress()}`
          );
          break;
      }
    }

    setGenerated(results);
    toast.success(`Generated ${results.length} item${results.length !== 1 ? "s" : ""}`);
  };

  const copyAll = async () => {
    if (generated.length === 0) return;
    try {
      await navigator.clipboard.writeText(generated.join("\n"));
      toast.success("All data copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const clear = () => {
    setGenerated([]);
    setCount("1");
    toast.success("Cleared");
  };

  return (
    <div className="min-h-screen">
      <div className="container px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Database className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                Fake Data Generator
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Generate fake names, emails, addresses
            </p>
          </div>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Data Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs value={dataType} onValueChange={(v) => setDataType(v as typeof dataType)}>
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="name">Name</TabsTrigger>
                  <TabsTrigger value="email">Email</TabsTrigger>
                  <TabsTrigger value="phone">Phone</TabsTrigger>
                  <TabsTrigger value="address">Address</TabsTrigger>
                  <TabsTrigger value="all">All</TabsTrigger>
                </TabsList>
              </Tabs>

              <div>
                <Label htmlFor="count">Count (1-100)</Label>
                <Input
                  id="count"
                  type="number"
                  min="1"
                  max="100"
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  className="mt-1"
                />
              </div>

              <Button onClick={generate} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Generate Data
              </Button>
            </CardContent>
          </Card>

          {/* Generated Data */}
          {generated.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Generated Data</CardTitle>
                  <div className="flex gap-2">
                    <Button onClick={copyAll} variant="outline" size="sm">
                      <Copy className="h-4 w-4 mr-2" />
                      Copy All
                    </Button>
                    <Button onClick={clear} variant="outline" size="sm">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                  </div>
                </div>
                <CardDescription>{generated.length} item{generated.length !== 1 ? "s" : ""} generated</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={generated.join("\n")}
                  readOnly
                  className="min-h-[300px] font-mono text-sm"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
