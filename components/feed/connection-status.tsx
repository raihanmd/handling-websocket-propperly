"use client";

import type { ConnectionStatus } from "@/lib/ws-manager";
import { Circle } from "lucide-react";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";

interface Props {
  status: ConnectionStatus;
}

const STATUS_CONFIG: Record<
  ConnectionStatus,
  { color: string; label: string; bgColor: string }
> = {
  connected: {
    color: "text-green-600",
    label: "Connected",
    bgColor: "bg-green-50 dark:bg-green-950/30",
  },
  reconnecting: {
    color: "text-amber-600",
    label: "Connecting...",
    bgColor: "bg-amber-50 dark:bg-amber-950/30",
  },
  error: {
    color: "text-yellow-600",
    label: "Error",
    bgColor: "bg-yellow-50 dark:bg-yellow-950/30",
  },
  disconnected: {
    color: "text-red-600",
    label: "Disconnected",
    bgColor: "bg-red-50 dark:bg-red-950/30",
  },
};

export default function ConnectionStatus({ status }: Props) {
  const config = STATUS_CONFIG[status];

  return (
    <Badge className={cn("p-4", config.bgColor)}>
      <Circle className={`w-2 h-2 fill-current ${config.color}`} />
      <span className={`text-sm font-medium ${config.color}`}>
        {config.label}
      </span>
    </Badge>
  );
}
