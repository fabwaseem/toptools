#!/usr/bin/env tsx
/**
 * Fix Tool Registry: Extract actual component export names and update registry
 *
 * This script reads all component files and extracts their actual export names,
 * then updates the tool registry with correct imports.
 */

import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const getDirname = () => {
  try {
    return path.dirname(fileURLToPath(import.meta.url));
  } catch {
    return path.dirname(require.main?.filename || __filename || "");
  }
};

const __dirname = getDirname();
const ROOT_DIR = path.resolve(__dirname, "..");
const COMPONENTS_DIR = path.join(ROOT_DIR, "components", "tools");
const REGISTRY_FILE = path.join(ROOT_DIR, "lib", "tool-registry.tsx");

interface ComponentInfo {
  category: string;
  slug: string;
  toolId: string;
  componentName: string;
  filePath: string;
}

function extractComponentName(filePath: string): string | null {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(filePath, "utf-8");
    // Match: export function ComponentName( or export const ComponentName =
    const namedExportRegex = /export\s+(?:function|const)\s+(\w+)/;
    const match = content.match(namedExportRegex);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function findAllComponents(): ComponentInfo[] {
  const components: ComponentInfo[] = [];
  const categories = fs.readdirSync(COMPONENTS_DIR, { withFileTypes: true });

  for (const categoryDir of categories) {
    if (!categoryDir.isDirectory()) continue;

    const categoryPath = path.join(COMPONENTS_DIR, categoryDir.name);
    const files = fs.readdirSync(categoryPath);

    for (const file of files) {
      if (!file.endsWith(".tsx")) continue;

      const slug = file.replace(/\.tsx$/, "");
      const toolId = `${categoryDir.name}-${slug}`;
      const filePath = path.join(categoryPath, file);
      const componentName = extractComponentName(filePath);

      if (componentName) {
        components.push({
          category: categoryDir.name,
          slug,
          toolId,
          componentName,
          filePath,
        });
      }
    }
  }

  return components;
}

function generateRegistry(components: ComponentInfo[]): string {
  // Group by category
  const byCategory = new Map<string, ComponentInfo[]>();
  for (const comp of components) {
    if (!byCategory.has(comp.category)) {
      byCategory.set(comp.category, []);
    }
    byCategory.get(comp.category)!.push(comp);
  }

  // Track component name usage to handle duplicates
  const nameUsage = new Map<string, number>();
  for (const comp of components) {
    nameUsage.set(comp.componentName, (nameUsage.get(comp.componentName) || 0) + 1);
  }

  // Generate imports with aliases for duplicates
  const imports: string[] = [];
  const registryEntries: string[] = [];
  const usedAliases = new Set<string>();

  const sortedCategories = Array.from(byCategory.keys()).sort();
  const categoryLabels: Record<string, string> = {
    audio: "Audio Tools",
    calc: "Calculator Tools",
    color: "Color Tools",
    data: "Data Tools",
    datetime: "DateTime Tools",
    dev: "Developer Tools",
    education: "Education Tools",
    encoding: "Encoding Tools",
    file: "File Tools",
    finance: "Finance Tools",
    health: "Health Tools",
    image: "Image Tools",
    network: "Network Tools",
    pdf: "PDF Tools",
    productivity: "Productivity Tools",
    qrcode: "QR Code Tools",
    random: "Random Tools",
    security: "Security Tools",
    seo: "SEO Tools",
    social: "Social Tools",
    text: "Text Tools",
    video: "Video Tools",
    writing: "Writing Tools",
  };

  for (const category of sortedCategories) {
    const categoryComps = byCategory.get(category)!;
    categoryComps.sort((a, b) => a.toolId.localeCompare(b.toolId));

    // Add category comment
    imports.push(`// ${categoryLabels[category] || category}`);
    for (const comp of categoryComps) {
      const importPath = `@/components/tools/${comp.category}/${comp.slug}`;

      // If component name is used multiple times, create an alias
      let importName = comp.componentName;
      let registryName = comp.componentName;

      if (nameUsage.get(comp.componentName)! > 1) {
        // Create alias: CategoryComponentName
        const alias = `${comp.category.charAt(0).toUpperCase() + comp.category.slice(1)}${comp.componentName}`;
        // Make sure alias is unique
        let finalAlias = alias;
        let counter = 1;
        while (usedAliases.has(finalAlias)) {
          finalAlias = `${alias}${counter}`;
          counter++;
        }
        usedAliases.add(finalAlias);
        importName = `${comp.componentName} as ${finalAlias}`;
        registryName = finalAlias;
      }

      imports.push(`import { ${importName} } from "${importPath}";`);
      registryEntries.push(`  "${comp.toolId}": ${registryName},`);
    }
    imports.push(""); // Empty line between categories
  }

  // Remove last empty line
  if (imports[imports.length - 1] === "") {
    imports.pop();
  }

  return `import { ComponentType } from "react";

// Import tool components by category
${imports.join("\n")}

export const toolComponents: Record<string, ComponentType> = {
${registryEntries.join("\n")}
};

// Type guard to check if a tool component exists
export function hasToolComponent(toolId: string): boolean {
  return toolId in toolComponents;
}

// Get tool component by ID
export function getToolComponent(toolId: string): ComponentType | undefined {
  return toolComponents[toolId];
}
`;
}

async function fixRegistry(): Promise<void> {
  console.log("🔍 Finding all component files...");
  const components = findAllComponents();
  console.log(`Found ${components.length} components\n`);

  if (components.length === 0) {
    console.log("No components found.");
    return;
  }

  console.log("📝 Generating registry...");
  const newRegistry = generateRegistry(components);

  console.log("💾 Writing registry file...");
  fs.writeFileSync(REGISTRY_FILE, newRegistry, "utf-8");

  console.log("✅ Registry fixed successfully!");
  console.log(`\nUpdated ${components.length} component imports`);
}

fixRegistry().catch(console.error);

