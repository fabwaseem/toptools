"use client";

import { WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface OfflineBadgeProps {
  className?: string;
  variant?: "default" | "secondary" | "outline";
}

export function OfflineBadge({
  className,
  variant = "secondary",
}: OfflineBadgeProps) {
  return (
    <Badge
      variant={variant}
      className={cn(
        "flex items-center gap-1 bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        className
      )}
      title="Works offline - No internet required"
    >
      <WifiOff className="h-3 w-3" />
      <span className="text-xs font-medium">Offline</span>
    </Badge>
  );
}
