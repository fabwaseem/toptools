"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/seo";

interface ToolSchemaProps {
  toolName: string;
  toolDescription: string;
  toolUrl: string;
  category: string;
}

export function ToolSchema({
  toolName,
  toolDescription,
  toolUrl,
  category,
}: ToolSchemaProps) {
  useEffect(() => {
    // Add WebApplication schema
    const toolSchema = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: toolName,
      description: toolDescription,
      url: `${siteConfig.url}${toolUrl}`,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      browserRequirements: "Requires JavaScript. Requires HTML5.",
      author: {
        "@type": "Organization",
        name: siteConfig.name,
      },
    };

    // Add Breadcrumb schema
    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: siteConfig.url,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Tools",
          item: `${siteConfig.url}/tools`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: category,
          item: `${siteConfig.url}/tools?category=${category.toLowerCase().replace(" tools", "")}`,
        },
        {
          "@type": "ListItem",
          position: 4,
          name: toolName,
          item: `${siteConfig.url}${toolUrl}`,
        },
      ],
    };

    // Add schemas to head
    const toolScriptId = `${toolName.toLowerCase().replace(/\s+/g, "-")}-tool-schema`;
    const breadcrumbScriptId = `${toolName.toLowerCase().replace(/\s+/g, "-")}-breadcrumb-schema`;

    // Remove existing scripts if any
    document.getElementById(toolScriptId)?.remove();
    document.getElementById(breadcrumbScriptId)?.remove();

    // Add tool schema
    const toolScript = document.createElement("script");
    toolScript.id = toolScriptId;
    toolScript.type = "application/ld+json";
    toolScript.textContent = JSON.stringify(toolSchema);
    document.head.appendChild(toolScript);

    // Add breadcrumb schema
    const breadcrumbScript = document.createElement("script");
    breadcrumbScript.id = breadcrumbScriptId;
    breadcrumbScript.type = "application/ld+json";
    breadcrumbScript.textContent = JSON.stringify(breadcrumbSchema);
    document.head.appendChild(breadcrumbScript);

    // Cleanup on unmount
    return () => {
      document.getElementById(toolScriptId)?.remove();
      document.getElementById(breadcrumbScriptId)?.remove();
    };
  }, [toolName, toolDescription, toolUrl, category]);

  return null;
}

