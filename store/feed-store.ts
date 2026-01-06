import { ConnectionStatus } from "@/lib/ws-manager";
import { Feed, TypeFeed } from "@/types/feed";
import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

type FeedState = {
  connectionStatus: ConnectionStatus;
  reconnectAttempt: number;

  feed: Record<string, Feed>;
  feedIds: Set<string>;

  types: TypeFeed[];
  selectedTypes: TypeFeed[];
  search: string | null;

  filteredFeed: Feed[];
  filteredSize: number;
};

type FeedActions = {
  addEvent: (event: Feed) => void;
  clearEvents: () => void;
  setSearch: (search: string | null) => void;

  /**
   * This function come with rules
   * - if incoming feed is `All` will replace selectedTypes with ['All']
   * - but otherwise just push is to the array
   * @param feed
   */
  setSelectedType: (feed: TypeFeed) => void;
  setConnectionStatus: (status: ConnectionStatus, attempt?: number) => void;
  getEventsByType: (type: TypeFeed) => Feed[];
};

export const useFeedStore = create<FeedState & { actions: FeedActions }>()(
  subscribeWithSelector((set, get) => ({
    types: [TypeFeed.ALL, TypeFeed.MARKET, TypeFeed.NEWS, TypeFeed.PRICE],

    connectionStatus: "disconnected",
    reconnectAttempt: 0,

    feed: {},
    feedIds: new Set<string>(),
    search: null,
    selectedTypes: [TypeFeed.ALL],

    filteredFeed: [],
    filteredSize: 0,

    actions: {
      addEvent: (_event) => {
        set((state) => {
          const { feed, feedIds } = state;

          // Check for duplicate ID with older timestamp
          if (feedIds.has(_event.id)) {
            if (_event.ts <= feed[_event.id].ts) {
              return {};
            }
          }

          const nextEventIds = new Set(feedIds);
          nextEventIds.add(_event.id);

          return {
            feed: {
              ...feed,
              [_event.id]: _event,
            },
            feedIds: nextEventIds,
          };
        });
      },

      setSelectedType: (feed) => {
        set((state) => {
          if (feed === TypeFeed.ALL) {
            return { selectedTypes: [TypeFeed.ALL] };
          } else {
            const current = state.selectedTypes.filter(
              (f) => f !== TypeFeed.ALL
            );
            const isFeedSelected = current.includes(feed);

            if (isFeedSelected) {
              return { selectedTypes: current.filter((f) => f !== feed) };
            } else {
              return { selectedTypes: [...current, feed] };
            }
          }
        });
      },

      setConnectionStatus: (status, attempt) => {
        set(() => ({
          connectionStatus: status,
          reconnectAttempt: attempt || 0,
        }));
      },

      setSearch: (search) => {
        set(() => ({ search }));
      },

      clearEvents: () => {
        set(() => ({
          feed: {},
          feedIds: new Set<string>(),
        }));
      },

      getEventsByType: (type: TypeFeed) => {
        const { feed } = get();
        if (type === TypeFeed.ALL) {
          return Object.values(feed);
        }
        return Object.values(feed).filter((event) => event.feed === type);
      },
    },
  }))
);

const computeFilteredEvents = (
  feed: Record<string, Feed>,
  selectedTypes: TypeFeed[],
  search: string | null
): Feed[] => {
  let eventList = Object.values(feed);

  const effectiveTypes: string[] = selectedTypes.filter(
    (t) => t !== TypeFeed.ALL
  );

  if (effectiveTypes.length > 0) {
    eventList = eventList.filter((event) =>
      effectiveTypes.includes(event.feed)
    );
  }

  const query = search?.trim().toLowerCase();
  if (query) {
    eventList = eventList.filter(
      (event) =>
        event.title.toLowerCase().includes(query) ||
        event.body?.toLowerCase().includes(query)
    );
  }

  return eventList.sort((a, b) => b.ts - a.ts);
};

useFeedStore.subscribe(
  (state) => ({
    feed: state.feed,
    selectedTypes: state.selectedTypes,
    search: state.search,
  }),
  (deps) => {
    const filteredFeed = computeFilteredEvents(
      deps.feed,
      deps.selectedTypes,
      deps.search
    );

    useFeedStore.setState({ filteredFeed });
  },
  {
    equalityFn: (a, b) => {
      const feedsEqual =
        a.selectedTypes.length === b.selectedTypes.length &&
        a.selectedTypes.every((feed, idx) => feed === b.selectedTypes[idx]);

      const feedKeysEqual =
        Object.keys(a.feed).length === Object.keys(b.feed).length &&
        Object.keys(a.feed).every((key) => a.feed[key] === b.feed[key]);

      return feedKeysEqual && feedsEqual && a.search === b.search;
    },
  }
);

const computerFilteredSize = (
  feed: Record<string, Feed>,
  selectedTypes: TypeFeed[],
  search: string | null
): number => {
  let eventList = Object.values(feed);

  const effectiveTypes: string[] = selectedTypes.filter(
    (t) => t !== TypeFeed.ALL
  );

  if (effectiveTypes.length > 0) {
    eventList = eventList.filter((event) =>
      effectiveTypes.includes(event.feed)
    );
  }

  const query = search?.trim().toLowerCase();
  if (query) {
    eventList = eventList.filter(
      (event) =>
        event.title.toLowerCase().includes(query) ||
        (event.body && event.body.toLowerCase().includes(query))
    );
  }

  return eventList.length;
};

useFeedStore.subscribe(
  (state) => ({
    feed: state.feed,
    selectedTypes: state.selectedTypes,
    search: state.search,
  }),
  (deps) => {
    const filteredSize = computerFilteredSize(
      deps.feed,
      deps.selectedTypes,
      deps.search
    );

    useFeedStore.setState({ filteredSize });
  },
  {
    equalityFn: (a, b) => {
      const feedsEqual =
        a.selectedTypes.length === b.selectedTypes.length &&
        a.selectedTypes.every((feed, idx) => feed === b.selectedTypes[idx]);

      // Compare feed objects by keys and values
      const feedKeysEqual =
        Object.keys(a.feed).length === Object.keys(b.feed).length &&
        Object.keys(a.feed).every((key) => a.feed[key] === b.feed[key]);

      return feedKeysEqual && feedsEqual && a.search === b.search;
    },
  }
);
