import * as fs from "fs";
import * as path from "path";

// Get directory path (works with both CommonJS and ESM)
function getDirname() {
  if (typeof __dirname !== "undefined") {
    return __dirname;
  }
  const __filename = new URL(import.meta.url).pathname;
  return path.dirname(__filename);
}

const toolsFilePath = path.join(getDirname(), "../lib/tools.ts");

console.log("Reading tools.ts file...");
let content = fs.readFileSync(toolsFilePath, "utf-8");

console.log("Removing href properties from tools array...");

// Remove href properties - pattern matches ", href: "/tools/...","
const hrefPattern = /,\s*href:\s*"[^"]+",?\s*/g;
const matches = content.match(hrefPattern);
const matchCount = matches ? matches.length : 0;

// Simple replace - should be fast
content = content.replace(hrefPattern, "");

console.log(`Removed ${matchCount} href properties`);

// Write back to file
fs.writeFileSync(toolsFilePath, content, "utf-8");

console.log("✅ Successfully removed all href properties from tools.ts");
