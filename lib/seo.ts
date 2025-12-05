import { Metadata } from "next";

export const siteConfig = {
  name: "TopTools",
  title: "TopTools - Free Online Tools for Images, PDFs, Text & Developers",
  description:
    "Free online tools to compress images, edit PDFs, transform text, and more. Fast, secure, and runs entirely in your browser. No signup required.",
  url: "https://toptools.dev",
  ogImage: "/og-image.png",
  keywords: [
    "online tools",
    "free tools",
    "image compressor",
    "pdf tools",
    "text tools",
    "developer tools",
    "compress images",
    "resize images",
    "merge pdf",
    "split pdf",
    "json formatter",
    "base64 encoder",
    "word counter",
    "case converter",
    "browser tools",
    "no signup",
    "privacy first",
  ],
  author: "TopTools",
  creator: "TopTools",
  publisher: "TopTools",
  twitterHandle: "@toptools",
  locale: "en_US",
};

export const defaultMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.author }],
  creator: siteConfig.creator,
  publisher: siteConfig.publisher,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: siteConfig.twitterHandle,
  },
  alternates: {
    canonical: siteConfig.url,
  },
  verification: {
    google: "your-google-verification-code",
    // yandex: 'your-yandex-verification-code',
    // bing: 'your-bing-verification-code',
  },
  category: "technology",
};

// Tool-specific SEO data
export interface ToolSEO {
  title: string;
  description: string;
  keywords: string[];
  canonicalPath: string;
}

export const toolSEOData: Record<string, ToolSEO> = {
  // Image Tools
  "image-compressor": {
    title: "Image Compressor - Compress Images Online Free",
    description:
      "Compress JPG, PNG, WebP images online for free. Reduce image file size up to 90% without losing quality. Fast, secure, no signup required.",
    keywords: [
      "image compressor",
      "compress image online",
      "reduce image size",
      "compress jpg",
      "compress png",
      "compress webp",
      "image optimizer",
      "free image compression",
      "bulk image compressor",
    ],
    canonicalPath: "/tools/image/compressor",
  },
  "image-resizer": {
    title: "Image Resizer - Resize Images Online Free",
    description:
      "Resize images to any dimension online for free. Scale, crop, or fit images to exact pixels or percentages. Supports JPG, PNG, WebP.",
    keywords: [
      "image resizer",
      "resize image online",
      "image scaler",
      "resize photo",
      "change image size",
      "resize jpg",
      "resize png",
      "free image resizer",
      "bulk resize images",
    ],
    canonicalPath: "/tools/image/resizer",
  },
  "image-cropper": {
    title: "Image Cropper - Crop Images Online Free",
    description:
      "Crop images online for free with preset aspect ratios or custom dimensions. Perfect for social media, profiles, and thumbnails.",
    keywords: [
      "image cropper",
      "crop image online",
      "photo cropper",
      "crop picture",
      "image cutter",
      "crop for instagram",
      "crop for facebook",
      "free image cropper",
      "aspect ratio cropper",
    ],
    canonicalPath: "/tools/image/cropper",
  },
  "image-converter": {
    title: "Image Converter - Convert Images Online Free",
    description:
      "Convert images between JPG, PNG, WebP, GIF formats online for free. Batch convert multiple images at once. Fast and secure.",
    keywords: [
      "image converter",
      "convert image online",
      "jpg to png",
      "png to jpg",
      "webp converter",
      "image format converter",
      "free image converter",
      "batch image converter",
    ],
    canonicalPath: "/tools/image/converter",
  },

  // PDF Tools
  "pdf-compressor": {
    title: "PDF Compressor - Compress PDF Files Online Free",
    description:
      "Compress PDF files online for free. Reduce PDF size up to 90% for easy sharing via email. Fast, secure, no signup required.",
    keywords: [
      "pdf compressor",
      "compress pdf online",
      "reduce pdf size",
      "pdf optimizer",
      "shrink pdf",
      "free pdf compressor",
      "compress pdf for email",
      "pdf file size reducer",
    ],
    canonicalPath: "/tools/pdf/compressor",
  },
  "pdf-merger": {
    title: "PDF Merger - Merge PDF Files Online Free",
    description:
      "Merge multiple PDF files into one document online for free. Combine PDFs quickly and easily. Drag and drop to reorder pages.",
    keywords: [
      "pdf merger",
      "merge pdf online",
      "combine pdf",
      "join pdf files",
      "pdf combiner",
      "free pdf merger",
      "merge multiple pdfs",
      "pdf joiner",
    ],
    canonicalPath: "/tools/pdf/merger",
  },
  "pdf-splitter": {
    title: "PDF Splitter - Split PDF Files Online Free",
    description:
      "Split PDF files into multiple documents online for free. Extract specific pages or split by page ranges. Fast and secure.",
    keywords: [
      "pdf splitter",
      "split pdf online",
      "separate pdf pages",
      "extract pdf pages",
      "pdf separator",
      "free pdf splitter",
      "divide pdf",
      "pdf page extractor",
    ],
    canonicalPath: "/tools/pdf/splitter",
  },
  "pdf-to-image": {
    title: "PDF to Image - Convert PDF to JPG/PNG Online Free",
    description:
      "Convert PDF pages to high-quality JPG or PNG images online for free. Export all pages or select specific ones. Adjustable DPI.",
    keywords: [
      "pdf to image",
      "pdf to jpg",
      "pdf to png",
      "convert pdf to image",
      "pdf to picture",
      "export pdf as image",
      "free pdf to image",
      "pdf page to image",
    ],
    canonicalPath: "/tools/pdf/to-image",
  },
  "pdf-protect": {
    title: "Protect PDF - Add Password to PDF Online Free",
    description:
      "Add password protection to PDF files online for free. Encrypt PDFs with owner and user passwords. Set permissions for printing and copying.",
    keywords: [
      "protect pdf",
      "password protect pdf",
      "encrypt pdf",
      "pdf security",
      "lock pdf",
      "pdf encryption",
      "free pdf protection",
      "secure pdf online",
    ],
    canonicalPath: "/tools/pdf/protect",
  },
  "pdf-unlock": {
    title: "Unlock PDF - Remove PDF Password Online Free",
    description:
      "Remove password protection from PDF files online for free. Unlock encrypted PDFs to enable printing and editing.",
    keywords: [
      "unlock pdf",
      "remove pdf password",
      "pdf unlocker",
      "decrypt pdf",
      "pdf password remover",
      "free pdf unlock",
      "open protected pdf",
      "remove pdf encryption",
    ],
    canonicalPath: "/tools/pdf/unlock",
  },

  // Text Tools
  "case-converter": {
    title: "Case Converter - Change Text Case Online Free",
    description:
      "Convert text to uppercase, lowercase, title case, sentence case online for free. Transform text formatting instantly.",
    keywords: [
      "case converter",
      "text case converter",
      "uppercase converter",
      "lowercase converter",
      "title case converter",
      "sentence case",
      "change text case",
      "free case converter",
    ],
    canonicalPath: "/tools/text/case-converter",
  },
  "word-counter": {
    title: "Word Counter - Count Words & Characters Online Free",
    description:
      "Count words, characters, sentences, and paragraphs online for free. Get reading time and speaking time estimates. Perfect for writers.",
    keywords: [
      "word counter",
      "character counter",
      "letter counter",
      "text counter",
      "word count tool",
      "free word counter",
      "sentence counter",
      "paragraph counter",
    ],
    canonicalPath: "/tools/text/counter",
  },
  "text-diff": {
    title: "Text Diff - Compare Text Online Free",
    description:
      "Compare two texts and find differences online for free. Highlight additions, deletions, and changes between versions.",
    keywords: [
      "text diff",
      "compare text",
      "text comparison",
      "diff checker",
      "find text differences",
      "free text diff",
      "online diff tool",
      "text compare tool",
    ],
    canonicalPath: "/tools/text/diff",
  },
  "lorem-generator": {
    title: "Lorem Ipsum Generator - Generate Placeholder Text Free",
    description:
      "Generate Lorem Ipsum placeholder text online for free. Create paragraphs, sentences, or words for your designs and mockups.",
    keywords: [
      "lorem ipsum generator",
      "placeholder text generator",
      "dummy text",
      "lorem ipsum",
      "fake text generator",
      "free lorem generator",
      "design placeholder",
      "mockup text",
    ],
    canonicalPath: "/tools/text/lorem-generator",
  },

  // Developer Tools
  "json-formatter": {
    title: "JSON Formatter - Format & Validate JSON Online Free",
    description:
      "Format, validate, and beautify JSON data online for free. Minify or prettify JSON with syntax highlighting. Fix JSON errors.",
    keywords: [
      "json formatter",
      "json validator",
      "json beautifier",
      "format json",
      "prettify json",
      "minify json",
      "free json formatter",
      "json syntax checker",
    ],
    canonicalPath: "/tools/dev/json-formatter",
  },
  base64: {
    title: "Base64 Encoder/Decoder - Encode & Decode Base64 Free",
    description:
      "Encode and decode Base64 strings online for free. Convert text to Base64 and Base64 to text instantly. Support for files and images.",
    keywords: [
      "base64 encoder",
      "base64 decoder",
      "encode base64",
      "decode base64",
      "base64 converter",
      "free base64 tool",
      "base64 online",
      "text to base64",
    ],
    canonicalPath: "/tools/dev/base64",
  },
  "code-minifier": {
    title: "Code Minifier - Minify JavaScript, CSS, HTML Free",
    description:
      "Minify JavaScript, CSS, and HTML code online for free. Reduce file size by removing whitespace and comments. Optimize your code.",
    keywords: [
      "code minifier",
      "javascript minifier",
      "css minifier",
      "html minifier",
      "minify code",
      "compress code",
      "free code minifier",
      "js minifier",
    ],
    canonicalPath: "/tools/dev/minifier",
  },
};

// Helper function to generate metadata for a tool page
export function generateToolMetadata(
  tool: {
    name: string;
    description?: string | null;
    seo?: {
      title: string;
      description: string;
      keywords: string[];
      canonicalPath: string;
    } | null;
  } | null
): Metadata {
  // Use SEO data from database if available, otherwise fallback to tool data
  const seo = tool?.seo;

  if (!tool) {
    return {
      title: "Tool Not Found",
      description: "The requested tool could not be found",
    };
  }

  // If SEO data exists, use it
  if (seo) {
    return {
      title: seo.title,
      description: seo.description,
      keywords: seo.keywords,
      alternates: {
        canonical: seo.canonicalPath,
      },
      openGraph: {
        title: seo.title,
        description: seo.description,
        url: `${siteConfig.url}${seo.canonicalPath}`,
        siteName: siteConfig.name,
        images: [
          {
            url: siteConfig.ogImage,
            width: 1200,
            height: 630,
            alt: seo.title,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: seo.title,
        description: seo.description,
        images: [siteConfig.ogImage],
      },
    };
  }

  // Fallback to tool data if no SEO data
  return {
    title: `${tool.name} | ${siteConfig.name}`,
    description: tool.description || `Use ${tool.name} online for free`,
    openGraph: {
      title: `${tool.name} | ${siteConfig.name}`,
      description: tool.description || `Use ${tool.name} online for free`,
      siteName: siteConfig.name,
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: tool.name,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${tool.name} | ${siteConfig.name}`,
      description: tool.description || `Use ${tool.name} online for free`,
      images: [siteConfig.ogImage],
    },
  };
}

// JSON-LD structured data generators
export function generateWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}/tools?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`,
    sameAs: ["https://twitter.com/toptools", "https://github.com/toptools"],
  };
}

export function generateToolSchema(tool: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.description,
    url: `${siteConfig.url}${tool.url}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    softwareVersion: "1.0",
    author: {
      "@type": "Organization",
      name: siteConfig.name,
    },
  };
}

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.url}`,
    })),
  };
}

export function generateFAQSchema(
  faqs: { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
