"use client";

import Script from "next/script";
import { generateToolSchema, generateBreadcrumbSchema } from "@/lib/seo";

interface ToolPageWrapperProps {
  toolName: string;
  toolDescription: string;
  toolUrl: string;
  categoryName: string;
  children: React.ReactNode;
}

export function ToolPageWrapper({
  toolName,
  toolDescription,
  toolUrl,
  categoryName,
  children,
}: ToolPageWrapperProps) {
  const toolSchema = generateToolSchema({
    name: toolName,
    description: toolDescription,
    url: toolUrl,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Tools", url: "/tools" },
    { name: categoryName, url: `/tools?category=${categoryName.toLowerCase().replace(" tools", "")}` },
    { name: toolName, url: toolUrl },
  ]);

  return (
    <>
      <Script
        id={`${toolName.toLowerCase().replace(/\s+/g, "-")}-schema`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }}
      />
      <Script
        id={`${toolName.toLowerCase().replace(/\s+/g, "-")}-breadcrumb`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {children}
    </>
  );
}

