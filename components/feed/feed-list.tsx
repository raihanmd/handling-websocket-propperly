"use client";

import { List, RowComponentProps } from "react-window";
import { useFeedStore } from "@/store/feed-store";
import FeedItem from "./feed-item";
import { Feed } from "@/types/feed";

export default function FeedList() {
  const filteredFeed = useFeedStore((s) => s.filteredFeed);

  const rowHeight = 120;

  return (
    <div className="h-150 rounded-lg bg-background/50">
      {filteredFeed.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center text-muted-foreground">
            <p className="text-sm">No events found</p>
            <p className="text-xs mt-1">Try adjusting your filters or search</p>
          </div>
        </div>
      ) : (
        <List
          className="scrollbar-thin scrollbar-thumb-muted scrollbar-track-background"
          rowComponent={Row}
          rowCount={filteredFeed.length}
          rowHeight={rowHeight}
          rowProps={{ feed: filteredFeed }}
        />
      )}
    </div>
  );
}

function Row({ index, style, feed }: RowComponentProps<{ feed: Feed[] }>) {
  const item = feed[index];

  return (
    <div style={style}>
      {item ? (
        <FeedItem feed={item} />
      ) : (
        <div className="text-center text-sm text-muted">Loading…</div>
      )}
    </div>
  );
}
