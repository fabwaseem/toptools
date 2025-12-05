#!/usr/bin/env tsx
/**
 * Migration Script: Convert Tool Pages to Components
 *
 * This script:
 * 1. Finds all tool pages in app/tools/{category}/{tool}/page.tsx
 * 2. Converts them to components in components/tools/{category}/{tool}.tsx
 * 3. Updates the tool registry automatically
 *
 * Usage: npm run migrate-tools
 *        or: tsx scripts/migrate-tools-to-components.ts
 */

import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

// Support both ESM and CommonJS
const getDirname = () => {
  try {
    return path.dirname(fileURLToPath(import.meta.url));
  } catch {
    return path.dirname(require.main?.filename || __filename || "");
  }
};

const __dirname = getDirname();
const ROOT_DIR = path.resolve(__dirname, "..");
const TOOLS_DIR = path.join(ROOT_DIR, "app", "tools");
const COMPONENTS_DIR = path.join(ROOT_DIR, "components", "tools");
const REGISTRY_FILE = path.join(ROOT_DIR, "lib", "tool-registry.tsx");

interface ToolInfo {
  category: string;
  slug: string;
  toolId: string;
  componentName: string;
  filePath: string;
  componentPath: string;
}

// Patterns to remove from page files
const REMOVE_PATTERNS = [
  // Remove ToolSchema imports and usage
  {
    import:
      /import\s+{\s*ToolSchema\s*}\s+from\s+["']@\/components\/seo\/tool-schema["'];?\s*\n/g,
    usage: /<ToolSchema[\s\S]*?\/>\s*\n?/g,
  },
  // Remove ToolHeader imports and usage
  {
    import:
      /import\s+{\s*ToolHeader\s*}\s+from\s+["']@\/components\/tools\/tool-header["'];?\s*\n/g,
    usage: /<ToolHeader[\s\S]*?\/>\s*\n?/g,
  },
  // Remove generateToolMetadata imports
  {
    import:
      /import\s+.*generateToolMetadata.*\s+from\s+["']@\/lib\/seo["'];?\s*\n/g,
    usage: null,
  },
  // Remove Metadata import if only used for generateMetadata
  {
    import: /import\s+{\s*Metadata\s*}\s+from\s+["']next["'];?\s*\n/g,
    usage: null,
  },
  // Remove generateMetadata function
  {
    import: null,
    usage: /export\s+async\s+function\s+generateMetadata[\s\S]*?}\s*\n\s*\n/g,
  },
  // Remove layout.tsx exports if present
  {
    import: /import\s+.*Metadata.*\s+from\s+["']next["'];?\s*\n/g,
    usage: null,
  },
  {
    import:
      /import\s+.*generateToolMetadata.*\s+from\s+["']@\/lib\/seo["'];?\s*\n/g,
    usage: null,
  },
  {
    import: null,
    usage: /export\s+const\s+metadata[\s\S]*?};\s*\n\s*\n/g,
  },
];

function toPascalCase(str: string): string {
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

function toCamelCase(str: string): string {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

/**
 * Extract the actual exported component name from a component file
 */
function extractComponentName(componentPath: string): string | null {
  if (!fs.existsSync(componentPath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(componentPath, "utf-8");
    // Match: export function ComponentName( or export const ComponentName =
    const namedExportRegex = /export\s+(?:function|const)\s+(\w+)/;
    const match = content.match(namedExportRegex);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function findToolPages(): ToolInfo[] {
  const tools: ToolInfo[] = [];
  const categories = fs.readdirSync(TOOLS_DIR, { withFileTypes: true });

  for (const categoryDir of categories) {
    if (!categoryDir.isDirectory() || categoryDir.name.startsWith("[")) {
      continue;
    }

    const categoryPath = path.join(TOOLS_DIR, categoryDir.name);
    const toolDirs = fs.readdirSync(categoryPath, { withFileTypes: true });

    for (const toolDir of toolDirs) {
      if (!toolDir.isDirectory()) continue;

      const pagePath = path.join(categoryPath, toolDir.name, "page.tsx");
      if (!fs.existsSync(pagePath)) continue;

      const toolId = `${categoryDir.name}-${toolDir.name}`;
      const componentPath = path.join(
        COMPONENTS_DIR,
        categoryDir.name,
        `${toolDir.name}.tsx`
      );

      // Try to get actual export name from existing component, otherwise use default
      const actualComponentName = extractComponentName(componentPath);
      const componentName = actualComponentName || toPascalCase(toolDir.name);

      tools.push({
        category: categoryDir.name,
        slug: toolDir.name,
        toolId,
        componentName,
        filePath: pagePath,
        componentPath,
      });
    }
  }

  return tools;
}

function convertPageToComponent(content: string): string {
  let converted = content;

  // Ensure it's a client component
  if (!converted.includes('"use client"')) {
    converted = '"use client";\n\n' + converted;
  }

  // Remove all patterns
  for (const pattern of REMOVE_PATTERNS) {
    if (pattern.import) {
      converted = converted.replace(pattern.import, "");
    }
    if (pattern.usage) {
      converted = converted.replace(pattern.usage, "");
    }
  }

  // Remove wrapper fragments that only contain ToolSchema/ToolHeader
  converted = converted.replace(/<>\s*<\/>/g, "");
  converted = converted.replace(/<>\s*\n\s*<\/>/g, "");

  // Change default export to named export
  // Match: export default function ToolNamePage() or export default function ToolName()
  const defaultExportRegex =
    /export\s+default\s+function\s+(\w+)(?:Page)?\s*\(/;
  const match = converted.match(defaultExportRegex);

  if (match) {
    const functionName = match[1];
    // Extract component name from function name (remove "Page" suffix if present)
    const componentName = functionName.replace(/Page$/, "");
    converted = converted.replace(
      defaultExportRegex,
      `export function ${componentName}(`
    );
  }

  // Clean up extra blank lines
  converted = converted.replace(/\n{3,}/g, "\n\n");

  return converted;
}

function ensureDirectoryExists(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function updateRegistry(tools: ToolInfo[]): void {
  const registryContent = fs.readFileSync(REGISTRY_FILE, "utf-8");

  // Group tools by category
  const toolsByCategory = new Map<string, ToolInfo[]>();
  for (const tool of tools) {
    if (!toolsByCategory.has(tool.category)) {
      toolsByCategory.set(tool.category, []);
    }
    toolsByCategory.get(tool.category)!.push(tool);
  }

  // Generate imports
  const imports: string[] = [];
  const registryEntries: string[] = [];

  // Sort categories alphabetically
  const sortedCategories = Array.from(toolsByCategory.keys()).sort();

  for (const category of sortedCategories) {
    const categoryTools = toolsByCategory.get(category)!;
    // Sort tools within category
    categoryTools.sort((a, b) => a.toolId.localeCompare(b.toolId));

    for (const tool of categoryTools) {
      const importPath = `@/components/tools/${tool.category}/${tool.slug}`;
      imports.push(`import { ${tool.componentName} } from "${importPath}";`);
      registryEntries.push(`  "${tool.toolId}": ${tool.componentName},`);
    }
  }

  // Find existing imports (from "// Import tool components" comment to last import before registry)
  const importCommentIndex = registryContent.indexOf(
    "// Import tool components by category"
  );

  // Find the registry object
  const registryStart = registryContent.indexOf("export const toolComponents");
  const registryEnd = registryContent.indexOf("};", registryStart);

  if (registryStart === -1 || registryEnd === -1) {
    console.error("Could not find toolComponents registry in registry file");
    return;
  }

  // Find where imports end (before the registry)
  let importsEnd = registryStart;
  if (importCommentIndex !== -1) {
    // Find the last import line before registry
    const lines = registryContent
      .substring(importCommentIndex, registryStart)
      .split("\n");
    let lastImportIndex = -1;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (lines[i].trim().startsWith("import ")) {
        lastImportIndex = i;
        break;
      }
    }
    if (lastImportIndex !== -1) {
      const beforeRegistry = registryContent.substring(0, registryStart);
      const importSection = registryContent.substring(
        importCommentIndex,
        registryStart
      );
      const importLines = importSection.split("\n");
      const lastImportLine = importLines[lastImportIndex];
      importsEnd =
        beforeRegistry.indexOf(lastImportLine) + lastImportLine.length;
    }
  }

  // Build new content
  const beforeImports = registryContent.substring(
    0,
    importCommentIndex !== -1 ? importCommentIndex : registryStart
  );
  const afterRegistry = registryContent.substring(registryEnd + 2);

  // Get existing registry entries (to preserve manually added ones)
  const existingRegistryContent = registryContent.substring(
    registryStart,
    registryEnd + 2
  );
  const existingEntries =
    existingRegistryContent.match(/\s+"[^"]+":\s+\w+,/g) || [];
  const existingToolIds = new Set(
    existingEntries
      .map((e) => e.match(/"([^"]+)"/)?.[1])
      .filter(Boolean) as string[]
  );

  // Add new entries, preserving existing ones
  const allEntries = [...registryEntries];
  for (const entry of existingEntries) {
    const toolId = entry.match(/"([^"]+)"/)?.[1];
    if (toolId && !tools.some((t) => t.toolId === toolId)) {
      allEntries.push(entry.trim());
    }
  }

  // Sort entries by tool ID
  allEntries.sort((a, b) => {
    const idA = a.match(/"([^"]+)"/)?.[1] || "";
    const idB = b.match(/"([^"]+)"/)?.[1] || "";
    return idA.localeCompare(idB);
  });

  const newContent =
    beforeImports +
    "// Import tool components by category\n" +
    imports.join("\n") +
    "\n" +
    "export const toolComponents: Record<string, ComponentType> = {\n" +
    allEntries.join("\n") +
    "\n};" +
    afterRegistry;

  fs.writeFileSync(REGISTRY_FILE, newContent, "utf-8");
}

async function migrateTools(): Promise<void> {
  console.log("🔍 Finding tool pages...");
  const tools = findToolPages();
  console.log(`Found ${tools.length} tool pages\n`);

  if (tools.length === 0) {
    console.log("No tools found to migrate.");
    return;
  }

  const migrated: string[] = [];
  const skipped: string[] = [];
  const errors: Array<{ tool: string; error: string }> = [];

  for (const tool of tools) {
    try {
      // Check if component already exists
      if (fs.existsSync(tool.componentPath)) {
        console.log(`⏭️  Skipping ${tool.toolId} (already exists)`);
        skipped.push(tool.toolId);
        continue;
      }

      console.log(`📝 Converting ${tool.toolId}...`);

      // Read page file
      const pageContent = fs.readFileSync(tool.filePath, "utf-8");

      // Convert to component
      const componentContent = convertPageToComponent(pageContent);

      // Ensure category directory exists
      ensureDirectoryExists(path.dirname(tool.componentPath));

      // Write component file
      fs.writeFileSync(tool.componentPath, componentContent, "utf-8");

      migrated.push(tool.toolId);
      console.log(`✅ Migrated ${tool.toolId}`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error(`❌ Error migrating ${tool.toolId}:`, errorMsg);
      errors.push({ tool: tool.toolId, error: errorMsg });
    }
  }

  // Update registry
  if (migrated.length > 0) {
    console.log("\n📋 Updating tool registry...");
    try {
      updateRegistry(tools.filter((t) => migrated.includes(t.toolId)));
      console.log("✅ Registry updated");
    } catch (error) {
      console.error("❌ Error updating registry:", error);
    }
  }

  // Summary
  console.log("\n" + "=".repeat(50));
  console.log("Migration Summary:");
  console.log(`✅ Migrated: ${migrated.length}`);
  console.log(`⏭️  Skipped: ${skipped.length}`);
  console.log(`❌ Errors: ${errors.length}`);

  if (migrated.length > 0) {
    console.log("\nMigrated tools:");
    migrated.forEach((id) => console.log(`  - ${id}`));
  }

  if (skipped.length > 0) {
    console.log("\nSkipped tools:");
    skipped.forEach((id) => console.log(`  - ${id}`));
  }

  if (errors.length > 0) {
    console.log("\nErrors:");
    errors.forEach(({ tool, error }) => console.log(`  - ${tool}: ${error}`));
  }
}

// Run migration
migrateTools().catch(console.error);
