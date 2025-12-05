"use client";

import { useEffect, useState } from "react";
import { WifiOff, Wifi } from "lucide-react";
import { toast } from "react-hot-toast";
import { cn } from "@/lib/utils";

export function OfflineDetector() {
  const [isOnline, setIsOnline] = useState(true);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    // Set initial state
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline) {
        toast.success("You're back online!", {
          icon: <Wifi className="h-4 w-4" />,
        });
        setWasOffline(false);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
      toast(
        (t) => (
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4" />
            <span>
              You're offline. Some tools may have limited functionality.
            </span>
          </div>
        ),
        {
          duration: 5000,
          icon: <WifiOff className="h-4 w-4 text-amber-500" />,
        }
      );
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [wasOffline]);

  if (isOnline) return null;

  return (
    <div
      className={cn(
        "fixed bottom-4 left-1/2 -translate-x-1/2 z-50",
        "bg-amber-500/10 border border-amber-500/20 text-amber-500",
        "px-4 py-2 rounded-lg shadow-lg backdrop-blur-sm",
        "flex items-center gap-2 text-sm font-medium"
      )}
    >
      <WifiOff className="h-4 w-4" />
      <span>You're offline</span>
    </div>
  );
}
