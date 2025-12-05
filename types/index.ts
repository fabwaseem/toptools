export type Tool = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  categories?: Array<{
    id: string;
    slug: string;
    name: string;
  }>;
};