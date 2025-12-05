import { Metadata } from "next";
import { siteConfig } from "@/lib/seo";

export const metadata: Metadata = {
  title: "All Free Online Tools - Image, PDF, Text & Developer Tools",
  description:
    "Browse 17+ free online tools for images, PDFs, text, and developers. Compress images, merge PDFs, format JSON, and more. All tools run in your browser.",
  keywords: [
    "free online tools",
    "image tools",
    "pdf tools",
    "text tools",
    "developer tools",
    "web tools",
    "browser tools",
  ],
  alternates: {
    canonical: "/tools",
  },
  openGraph: {
    title: "All Free Online Tools - Image, PDF, Text & Developer Tools",
    description:
      "Browse 17+ free online tools for images, PDFs, text, and developers. All tools run in your browser.",
    url: `${siteConfig.url}/tools`,
    siteName: siteConfig.name,
    type: "website",
  },
};

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
