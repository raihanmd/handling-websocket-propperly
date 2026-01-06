export type Feed = {
  id: string;
  feed: TypeFeed;
  ts: number;
  title: string;
  body?: string;
};

export enum TypeFeed {
  ALL = "All",
  NEWS = "News",
  MARKET = "Market",
  PRICE = "Price",
}
