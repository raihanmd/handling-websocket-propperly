"use client";
import { TypeFeed } from "@/types/feed";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { cn } from "@/lib/utils";

interface FeedFiltersProps {
  types: TypeFeed[];
  selectedTypes: TypeFeed[];
  onSelectedTypeChange: (type: TypeFeed) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function FeedFilters({
  types,
  selectedTypes,
  onSelectedTypeChange,
  searchQuery,
  onSearchChange,
}: FeedFiltersProps) {
  const toggleType = (type: TypeFeed) => {
    onSelectedTypeChange(type);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {types?.map((type) => (
          <Button
            key={type}
            onClick={() => toggleType(type)}
            className={cn("bg-primary text-primary-foreground", {
              "bg-muted text-muted-foreground hover:bg-muted/80":
                !selectedTypes.includes(type),
            })}
          >
            {type === TypeFeed.ALL
              ? "All"
              : type.replace("-", " ").charAt(0).toUpperCase() +
                type.slice(1).replace("-", " ")}
          </Button>
        ))}
      </div>

      <div className="relative">
        <Input
          type="text"
          placeholder="Search events by title or body..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
    </div>
  );
}
