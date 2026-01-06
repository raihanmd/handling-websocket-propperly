"use client";

import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Feed } from "@/types/feed";
import { cn } from "@/lib/utils";

const FEED_COLORS: Record<string, string> = {
  News: "bg-chart-2/10 text-chart-2 border-chart-2/20",
  Market: "bg-chart-1/10 text-chart-1 border-chart-1/20",
  Price: "bg-chart-4/10 text-chart-4 border-chart-4/20",
};

interface Props {
  feed: Feed;
}

export default function FeedItem({ feed }: Props) {
  const colorClass =
    FEED_COLORS[feed.feed] ||
    "bg-muted/10 text-muted-foreground border-muted/20";
  const timeAgo = formatDistanceToNow(new Date(feed.ts), { addSuffix: true });

  return (
    <div className="p-4 border border-border bg-card/50 hover:bg-card/80 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-foreground truncate text-balance">
              {feed.title}
            </h3>
            <Badge
              variant="outline"
              className={cn(
                `whitespace-nowrap text-xs font-medium p-3`,
                colorClass
              )}
            >
              {feed.feed}
            </Badge>
          </div>

          {feed.body && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {feed.body}
            </p>
          )}
          <p className="text-xs text-muted-foreground mt-2">{timeAgo}</p>
        </div>

        <div className="shrink-0 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded">
          ID: {feed.id.slice(0, 8)}
        </div>
      </div>
    </div>
  );
}
