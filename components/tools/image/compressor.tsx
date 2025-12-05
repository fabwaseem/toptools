"use client";

import { ImageCompressorTool } from "@/components/tools/image/image-compressor";
import {
  generateBreadcrumbSchema,
  generateToolSchema
} from "@/lib/seo";
import Script from "next/script";


const toolSchema = generateToolSchema({
  name: "Image Compressor",
  description:
    "Compress JPG, PNG, WebP images online for free. Reduce image file size up to 90% without losing quality.",
  url: "/tools/image/compressor",
});

const breadcrumbSchema = generateBreadcrumbSchema([
  { name: "Home", url: "/" },
  { name: "Tools", url: "/tools" },
  { name: "Image Compressor", url: "/tools/image/compressor" },
]);

export function ImageCompressor() {
  return (
    <>
      <Script
        id="image-compressor-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }}
      />
      <Script
        id="image-compressor-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ImageCompressorTool />
    </>
  );
}
