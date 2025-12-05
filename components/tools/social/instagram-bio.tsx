"use client";

import { useState } from "react";
import { Instagram, Copy, Check, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const FONTS = [
  { name: "Bold", transform: (t: string) => toBold(t) },
  { name: "Italic", transform: (t: string) => toItalic(t) },
  { name: "Bold Italic", transform: (t: string) => toBoldItalic(t) },
  { name: "Script", transform: (t: string) => toScript(t) },
  { name: "Gothic", transform: (t: string) => toGothic(t) },
  { name: "Monospace", transform: (t: string) => toMonospace(t) },
  { name: "Double Struck", transform: (t: string) => toDoubleStruck(t) },
  { name: "Circled", transform: (t: string) => toCircled(t) },
  { name: "Squares", transform: (t: string) => toSquares(t) },
  { name: "Small Caps", transform: (t: string) => toSmallCaps(t) },
];

const SYMBOLS = {
  arrows: ["→", "←", "↑", "↓", "↔", "↕", "⇒", "⇐", "⇑", "⇓", "➜", "➤", "⟹"],
  stars: ["★", "☆", "✦", "✧", "✪", "✫", "✬", "✭", "✯", "✰", "⭐", "🌟", "💫"],
  hearts: [
    "♥",
    "♡",
    "❤",
    "💕",
    "💖",
    "💗",
    "💘",
    "💝",
    "💞",
    "💟",
    "❣",
    "💓",
    "💔",
  ],
  decorative: ["✿", "❀", "❁", "❂", "❃", "❄", "❅", "❆", "✾", "✽", "✼", "✻", "❊"],
  lines: ["━", "─", "═", "▬", "═══", "───", "━━━", "▪▪▪", "•••", "❧", "☙", "❦"],
  misc: ["☀", "☁", "☂", "☃", "✈", "♛", "♕", "♔", "⚡", "☯", "✌", "☮", "♻"],
};

function toBold(text: string): string {
  const chars =
    "𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵";
  return transform(text, chars);
}

function toItalic(text: string): string {
  const chars =
    "𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻0123456789";
  return transform(text, chars);
}

function toBoldItalic(text: string): string {
  const chars =
    "𝘼𝘽𝘾𝘿𝙀𝙁𝙂𝙃𝙄𝙅𝙆𝙇𝙈𝙉𝙊𝙋𝙌𝙍𝙎𝙏𝙐𝙑𝙒𝙓𝙔𝙕𝙖𝙗𝙘𝙙𝙚𝙛𝙜𝙝𝙞𝙟𝙠𝙡𝙢𝙣𝙤𝙥𝙦𝙧𝙨𝙩𝙪𝙫𝙬𝙭𝙮𝙯0123456789";
  return transform(text, chars);
}

function toScript(text: string): string {
  const chars =
    "𝒜𝐵𝒞𝒟𝐸𝐹𝒢𝐻𝐼𝒥𝒦𝐿𝑀𝒩𝒪𝒫𝒬𝑅𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵𝒶𝒷𝒸𝒹𝑒𝒻𝑔𝒽𝒾𝒿𝓀𝓁𝓂𝓃𝑜𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏0123456789";
  return transform(text, chars);
}

function toGothic(text: string): string {
  const chars =
    "𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷0123456789";
  return transform(text, chars);
}

function toMonospace(text: string): string {
  const chars =
    "𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿";
  return transform(text, chars);
}

function toDoubleStruck(text: string): string {
  const chars =
    "𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡";
  return transform(text, chars);
}

function toCircled(text: string): string {
  const chars =
    "ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ⓪①②③④⑤⑥⑦⑧⑨";
  return transform(text, chars);
}

function toSquares(text: string): string {
  const chars =
    "🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉0123456789";
  return transform(text, chars);
}

function toSmallCaps(text: string): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ0123456789";
  return transform(text, chars);
}

function transform(text: string, chars: string): string {
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return text
    .split("")
    .map((char) => {
      const index = alphabet.indexOf(char);
      if (index !== -1) {
        return [...chars][index] || char;
      }
      return char;
    })
    .join("");
}

export function InstagramBio() {
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(null), 2000);
  };

  const insertSymbol = (symbol: string) => {
    setInput((prev) => prev + symbol);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className=" space-y-6">
          {/* Input */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Your Text
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your bio text here..."
                rows={3}
              />
              <p className="text-sm text-muted-foreground">
                {input.length}/150 characters (Instagram bio limit)
              </p>
            </CardContent>
          </Card>

          {/* Symbols */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Symbols</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(SYMBOLS).map(([category, symbols]) => (
                  <div key={category}>
                    <Label className="text-xs text-muted-foreground capitalize">
                      {category}
                    </Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {symbols.map((symbol, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0 text-lg"
                          onClick={() => insertSymbol(symbol)}
                        >
                          {symbol}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Font Styles */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Font Styles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {FONTS.map((font) => {
                  const transformed = input
                    ? font.transform(input)
                    : font.transform("Preview Text");
                  return (
                    <div
                      key={font.name}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div className="min-w-0 flex-1">
                        <Label className="text-xs text-muted-foreground">
                          {font.name}
                        </Label>
                        <p className="text-sm truncate">{transformed}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copy(transformed, font.name)}
                        disabled={!input}
                      >
                        {copied === font.name ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Tips</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Instagram bio has a 150 character limit</li>
                <li>Click symbols to add them to your text</li>
                <li>Copy styled text and paste it into Instagram</li>
                <li>Some fonts may not display on all devices</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
