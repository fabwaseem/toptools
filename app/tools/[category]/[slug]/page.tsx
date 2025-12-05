import { notFound } from "next/navigation";
import { Metadata } from "next";
import { generateToolMetadata } from "@/lib/seo";
import {
  getToolComponent,
  hasToolComponent,
  isToolInDevelopment,
} from "@/lib/tool-registry";
import { ToolSchema } from "@/components/seo/tool-schema";
import { ToolHeaderWrapper } from "@/components/tools/tool-header-wrapper";
import { fetchToolBySlug, fetchCategoryBySlug } from "@/lib/api-utils";
import { Tool } from "@/types";

interface ToolPageProps {
  params: Promise<{
    category: string;
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = await fetchToolBySlug(slug);

  return generateToolMetadata(tool);
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { category, slug } = await params;
  console.log({ slug });
  // Fetch tool data from API
  const tool: Tool = await fetchToolBySlug(slug);
  if (!tool) {
    notFound();
  }

  // Check if tool component exists
  if (!hasToolComponent(tool.slug)) {
    notFound();
  }

  // Get tool component
  const ToolComponent = getToolComponent(tool.slug);
  if (!ToolComponent) {
    notFound();
  }

  // Check if tool is in development (should not show header)
  const toolInDevelopment = isToolInDevelopment(tool.slug);

  // Get category data for header (only if not in development)
  const primaryCategory = tool.categories?.[0];
  const categoryData =
    !toolInDevelopment && primaryCategory
      ? await fetchCategoryBySlug(primaryCategory.slug)
      : null;

  // Construct tool URL
  const toolUrl = `/tools/${category}/${slug}`;

  // If tool is in development, don't show header or schema (similar to not-found page)
  if (toolInDevelopment) {
    return <ToolComponent />;
  }

  return (
    <>
      <ToolSchema
        toolName={tool.name}
        toolDescription={tool.description || ""}
        toolUrl={toolUrl}
        category={categoryData?.name || "Tools"}
      />
      <ToolHeaderWrapper
        title={tool.name}
        description={tool.description || ""}
        toolSlug={tool.slug}
        iconName={tool.icon || "Image"}
        gradient={categoryData?.gradient || "from-blue-500 to-purple-500"}
        category={
          categoryData
            ? {
                name: categoryData.name,
                href: `/tools?category=${categoryData.slug}`,
              }
            : undefined
        }
      />
      <ToolComponent />
    </>
  );
}
