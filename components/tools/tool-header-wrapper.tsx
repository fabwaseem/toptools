"use client";

import { LucideIcon } from "lucide-react";
import { ToolHeader } from "./tool-header";
import { getIconByName } from "@/lib/icon-utils";

interface ToolHeaderWrapperProps {
  title: string;
  description: string;
  toolSlug: string;
  iconName: string;
  gradient: string;
  category?: {
    name: string;
    href: string;
  };
}

export function ToolHeaderWrapper({
  iconName,
  ...props
}: ToolHeaderWrapperProps) {
  const Icon = getIconByName(iconName) || getIconByName("Image")!;
  return <ToolHeader icon={Icon} {...props} />;
}

