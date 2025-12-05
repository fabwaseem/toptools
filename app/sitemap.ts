import { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo";
import { fetchAllTools, fetchAllCategories } from "@/lib/api-utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  // Fetch tools and categories from API
  const tools = await fetchAllTools();
  const categories = await fetchAllCategories();

  // Tool pages
  const toolPages: MetadataRoute.Sitemap = tools.map((tool: any) => {
    const categorySlug = tool.categories?.[0]?.slug || "other";
    return {
      url: `${baseUrl}/tools/${categorySlug}/${tool.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    };
  });

  // Category pages
  const categoryPages: MetadataRoute.Sitemap = categories.map(
    (category: any) => ({
      url: `${baseUrl}/tools?category=${category.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })
  );

  return [...staticPages, ...toolPages, ...categoryPages];
}
