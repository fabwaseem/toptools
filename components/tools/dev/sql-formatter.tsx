"use client";

import { useState } from "react";
import { Database, Copy, Check, Trash2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type KeywordCase = "uppercase" | "lowercase" | "preserve";

const SQL_KEYWORDS = [
  "SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "ON", "AS",
  "JOIN", "LEFT", "RIGHT", "INNER", "OUTER", "FULL", "CROSS",
  "ORDER", "BY", "GROUP", "HAVING", "LIMIT", "OFFSET",
  "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE",
  "CREATE", "TABLE", "INDEX", "VIEW", "DROP", "ALTER", "ADD",
  "PRIMARY", "KEY", "FOREIGN", "REFERENCES", "UNIQUE", "NULL",
  "DEFAULT", "CHECK", "CONSTRAINT", "CASCADE",
  "UNION", "ALL", "DISTINCT", "EXISTS", "BETWEEN", "LIKE", "IS",
  "CASE", "WHEN", "THEN", "ELSE", "END", "COUNT", "SUM", "AVG", "MIN", "MAX",
  "ASC", "DESC", "NULLS", "FIRST", "LAST", "OVER", "PARTITION", "RANK", "ROW_NUMBER",
  "WITH", "RECURSIVE", "CTE", "MATERIALIZED", "TEMPORARY", "TEMP",
  "COMMIT", "ROLLBACK", "TRANSACTION", "BEGIN", "SAVEPOINT",
  "GRANT", "REVOKE", "TO", "PUBLIC", "SCHEMA", "DATABASE"
];

export function SqlFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [keywordCase, setKeywordCase] = useState<KeywordCase>("uppercase");
  const [indentSize, setIndentSize] = useState(2);
  const [newlineBeforeAnd, setNewlineBeforeAnd] = useState(true);
  const [copied, setCopied] = useState(false);

  const formatSQL = () => {
    if (!input.trim()) {
      toast.error("Enter SQL to format");
      return;
    }

    try {
      let sql = input.trim();

      // Normalize whitespace
      sql = sql.replace(/\s+/g, " ");

      // Apply keyword case
      if (keywordCase !== "preserve") {
        for (const keyword of SQL_KEYWORDS) {
          const regex = new RegExp(`\\b${keyword}\\b`, "gi");
          sql = sql.replace(regex, keywordCase === "uppercase" ? keyword.toUpperCase() : keyword.toLowerCase());
        }
      }

      const indent = " ".repeat(indentSize);

      // Add newlines before major clauses
      const majorClauses = [
        "SELECT", "FROM", "WHERE", "ORDER BY", "GROUP BY", "HAVING",
        "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "OUTER JOIN", "FULL JOIN", "CROSS JOIN", "JOIN",
        "UNION", "UNION ALL", "INTERSECT", "EXCEPT",
        "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM",
        "CREATE TABLE", "CREATE INDEX", "DROP TABLE", "ALTER TABLE",
        "LIMIT", "OFFSET"
      ];

      for (const clause of majorClauses) {
        const pattern = keywordCase === "lowercase" ? clause.toLowerCase() : clause;
        const regex = new RegExp(`\\s+${pattern}\\b`, "gi");
        sql = sql.replace(regex, `\n${pattern}`);
      }

      // Handle AND/OR
      if (newlineBeforeAnd) {
        const andOr = keywordCase === "lowercase" ? ["and", "or"] : ["AND", "OR"];
        for (const keyword of andOr) {
          const regex = new RegExp(`\\s+${keyword}\\b`, "gi");
          sql = sql.replace(regex, `\n${indent}${keyword}`);
        }
      }

      // Indent continuation lines
      const lines = sql.split("\n");
      const formatted = lines.map((line, index) => {
        if (index === 0) return line.trim();

        const trimmed = line.trim();
        const firstWord = trimmed.split(" ")[0].toUpperCase();

        // Don't indent major clauses
        if (majorClauses.some(c => firstWord.toUpperCase().startsWith(c.split(" ")[0]))) {
          return trimmed;
        }

        return indent + trimmed;
      });

      setOutput(formatted.join("\n"));
      toast.success("SQL formatted");
    } catch (error) {
      toast.error("Failed to format SQL");
    }
  };

  const minify = () => {
    if (!input.trim()) {
      toast.error("Enter SQL to minify");
      return;
    }

    const minified = input
      .replace(/\s+/g, " ")
      .replace(/\s*,\s*/g, ",")
      .replace(/\s*\(\s*/g, "(")
      .replace(/\s*\)\s*/g, ")")
      .trim();

    setOutput(minified);
    toast.success("SQL minified");
  };

  const copy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const clear = () => {
    setInput("");
    setOutput("");
  };

  const loadSample = () => {
    setInput(`select users.id, users.name, users.email, orders.id as order_id, orders.total, orders.created_at from users inner join orders on users.id = orders.user_id where users.status = 'active' and orders.total > 100 and orders.created_at > '2024-01-01' order by orders.created_at desc limit 50`);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Options */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <Label>Keyword Case</Label>
                  <Select value={keywordCase} onValueChange={(v) => setKeywordCase(v as KeywordCase)}>
                    <SelectTrigger className="w-36 mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="uppercase">UPPERCASE</SelectItem>
                      <SelectItem value="lowercase">lowercase</SelectItem>
                      <SelectItem value="preserve">Preserve</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Indent</Label>
                  <Select value={indentSize.toString()} onValueChange={(v) => setIndentSize(parseInt(v))}>
                    <SelectTrigger className="w-24 mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 spaces</SelectItem>
                      <SelectItem value="4">4 spaces</SelectItem>
                      <SelectItem value="1">1 tab</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="newlineAnd"
                    checked={newlineBeforeAnd}
                    onCheckedChange={setNewlineBeforeAnd}
                  />
                  <Label htmlFor="newlineAnd">Newline before AND/OR</Label>
                </div>

                <div className="ml-auto flex gap-2">
                  <Button variant="outline" size="sm" onClick={loadSample}>
                    Sample
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Input/Output */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Input SQL</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste your SQL query here..."
                  className="font-mono text-sm min-h-[300px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Formatted SQL</CardTitle>
                  <Button variant="ghost" size="sm" onClick={copy} disabled={!output}>
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={output}
                  readOnly
                  placeholder="Formatted SQL will appear here..."
                  className="font-mono text-sm min-h-[300px]"
                />
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-4">
            <Button onClick={formatSQL} className="flex-1">
              <RefreshCw className="h-4 w-4 mr-2" />
              Format SQL
            </Button>
            <Button onClick={minify} variant="outline" className="flex-1">
              Minify
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

