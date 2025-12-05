# Tool Components

This directory contains reusable tool components that are used by the dynamic route system.

## Structure

Components are organized by category:
```
components/tools/
├── image/
│   ├── image-converter.tsx
│   ├── image-compressor.tsx
│   └── ...
├── pdf/
│   ├── pdf-merger.tsx
│   └── ...
└── ...
```

Each tool should be a standalone component that:
- Is a client component (`"use client"`)
- Contains only the tool's UI and logic
- Does NOT include `ToolSchema` or `ToolHeader` (these are handled by the dynamic route)
- Exports as a named export with PascalCase name

## Example

```tsx
"use client";

import { useState } from "react";
// ... other imports

export function ImageConverter() {
  // Component logic here
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Your tool UI */}
    </div>
  );
}
```

## Migration Guide

### Automatic Migration (Recommended)

Use the migration script to automatically convert all tool pages:

```bash
npm run migrate-tools
```

This script will:
1. Find all tool pages in `app/tools/{category}/{tool}/page.tsx`
2. Convert them to components in `components/tools/{category}/{tool}.tsx`
3. Update the tool registry automatically

### Manual Migration

To manually convert an existing tool page to a component:

1. **Copy the page file** to `components/tools/{category}/{tool-name}.tsx`
   - Example: `app/tools/image/converter/page.tsx` → `components/tools/image/converter.tsx`

2. **Remove these imports and components:**
   - `ToolSchema` import and usage
   - `ToolHeader` import and usage
   - `generateToolMetadata` (if used)
   - `Metadata` import (if only used for generateMetadata)

3. **Remove the generateMetadata function** (if present)

4. **Keep the container wrapper** but remove ToolHeader:
   ```tsx
   // Before:
   <>
     <ToolSchema ... />
     <ToolHeader ... />
     <div className="container...">
       {/* content */}
     </div>
   </>
   
   // After:
   <div className="container...">
     {/* content */}
   </div>
   ```

5. **Export as named export:**
   ```tsx
   // Before:
   export default function ImageConverterPage() { ... }
   
   // After:
   export function ImageConverter() { ... }
   ```

6. **Register in `lib/tool-registry.tsx`:**
   ```tsx
   import { ImageConverter } from "@/components/tools/image/image-converter";
   
   export const toolComponents: Record<string, ComponentType> = {
     "image-converter": ImageConverter,
     // ...
   };
   ```

7. **The dynamic route** (`app/tools/[category]/[slug]/page.tsx`) will automatically:
   - Load the component
   - Add ToolSchema
   - Add ToolHeader
   - Handle SEO metadata

## Component Naming Convention

- File name: `kebab-case.tsx` (e.g., `image-converter.tsx`)
- Component name: `PascalCase` (e.g., `ImageConverter`)
- Tool ID: `{category}-{slug}` (e.g., `image-converter`)

## Benefits

- **Centralized routing**: One route handles all tools
- **Easier maintenance**: Components are reusable and organized by category
- **Better organization**: Clear separation of concerns and category-based structure
- **Type safety**: Registry ensures components exist
- **SEO**: Automatic metadata generation
- **Scalability**: Easy to add new tools by category

