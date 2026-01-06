"use client";

import useWebSocket from "@/hooks/use-websocket";
import { useFeedStore } from "@/store/feed-store";
import ConnectionStatus from "@/components/feed/connection-status";
import FeedFilters from "@/components/feed/feed-filters";
import FeedList from "@/components/feed/feed-list";
import { useShallow } from "zustand/shallow";
import { Button } from "@/components/ui/button";

export default function Page() {
  useWebSocket({ url: "ws://localhost:8081" });

  const actions = useFeedStore((s) => s.actions);
  const { status, search, selectedTypes, types, size } = useFeedStore(
    useShallow((s) => ({
      status: s.connectionStatus,
      types: s.types,
      selectedTypes: s.selectedTypes,
      search: s.search,
      size: s.filteredSize,
    }))
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <ConnectionStatus status={status} />
            <div className="space-x-4">
              <span className="text-sm">{size} Total Feeds</span>
              <Button onClick={actions.clearEvents}>Clear Feed</Button>
            </div>
          </div>

          <FeedFilters
            types={types}
            selectedTypes={selectedTypes}
            onSelectedTypeChange={actions.setSelectedType}
            searchQuery={search || ""}
            onSearchChange={actions.setSearch}
          />

          <FeedList />
        </div>
      </main>
    </div>
  );
}
