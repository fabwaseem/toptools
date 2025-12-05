"use client";

import { ToolInDevelopment } from "@/components/tools/tool-in-development";

export function BackgroundRemover() {
  return (
    <ToolInDevelopment
      toolName="Background Remover"
      description="We're working on integrating AI-powered background removal technology to help you remove backgrounds from images effortlessly."
      features={[
        "AI-powered background removal",
        "Support for multiple image formats (JPG, PNG, WebP, etc.)",
        "High-quality transparent output",
        "Fast processing with multiple model options",
        "Download processed images instantly",
      ]}
    />
  );
}
