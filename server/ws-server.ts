import { WebSocketServer, WebSocket } from "ws";

const PORT = 8081;
const SERVER_CRASH_INTERVAL_SECOND = 20;

let wss: WebSocketServer | null = null;
let serverCrashTimer: NodeJS.Timeout | null = null;
let eventIntervals: Map<WebSocket, NodeJS.Timeout> = new Map();

let isCrashed = false;

const FEEDS = ["Market", "News", "Price"] as const;
const TITLES = {
  News: [
    "Breaking: Major Tech Announcement",
    "Global Markets React to News",
    "New Policy Changes Announced",
    "Industry Leader Makes Statement",
  ],
  Market: [
    "S&P 500 Reaches New High",
    "Tech Stocks Rally Today",
    "Market Volatility Increases",
    "Crypto Market Shows Movement",
  ],
  Price: [
    "Bitcoin Price Surges",
    "Gold Prices Drop",
    "Oil Hits $80 per Barrel",
    "EUR/USD Exchange Rate Changes",
  ],
};

let eventIdCounter = 0;

function generateEvent() {
  const feed = FEEDS[Math.floor(Math.random() * FEEDS.length)];
  const title = TITLES[feed][Math.floor(Math.random() * TITLES[feed].length)];

  const isDuplicate = Math.random() < 0.1 && eventIdCounter > 5;
  const id = isDuplicate
    ? `event-${eventIdCounter - Math.floor(Math.random() * 5)}`
    : `event-${++eventIdCounter}`;

  return {
    id,
    feed,
    ts: Date.now(),
    title,
    body: `This is a mock ${feed} event.`,
  };
}

function generateMalformedEvent() {
  return {
    id: `malformed-${++eventIdCounter}`,
    wrongField: "invalid",
  };
}

function setupConnection(ws: WebSocket) {
  if (isCrashed) {
    ws.close(1011, "Server temporarily unavailable");
    return;
  }

  console.log("Client connected");

  const interval = setInterval(() => {
    if (isCrashed) return;
    if (ws.readyState !== WebSocket.OPEN) return;

    const isMalformed = Math.random() < 0.02;
    const event = isMalformed ? generateMalformedEvent() : generateEvent();

    try {
      ws.send(JSON.stringify(event));
    } catch {}
  }, Math.random() * 1500 + 500);

  eventIntervals.set(ws, interval);

  ws.on("close", () => {
    clearInterval(interval);
    eventIntervals.delete(ws);
  });

  ws.on("error", () => {
    clearInterval(interval);
    eventIntervals.delete(ws);
  });
}

function startServer() {
  if (wss) return;

  wss = new WebSocketServer({
    port: PORT,
    host: "127.0.0.1",
  });

  wss.on("connection", setupConnection);

  wss.on("listening", () => {
    console.log(`Mock WebSocket Server running on ws://127.0.0.1:${PORT}`);
  });

  wss.on("error", (err) => {
    console.error("WebSocket Server error:", err);
  });
}

function stopServer(): Promise<void> {
  return new Promise((resolve) => {
    if (!wss) return resolve();

    eventIntervals.forEach(clearInterval);
    eventIntervals.clear();

    wss.clients.forEach((client) => {
      try {
        client.terminate();
      } catch {}
    });

    wss.removeAllListeners();

    wss.close(() => {
      wss = null;
      resolve();
    });
  });
}

function scheduleServerCrash() {
  serverCrashTimer = setInterval(() => {
    console.log("Simulating server crash");

    isCrashed = true;

    wss?.clients.forEach((client) => {
      try {
        client.close(1011, "Server crash simulation");
      } catch {}
    });

    eventIntervals.forEach(clearInterval);
    eventIntervals.clear();

    setTimeout(() => {
      console.log("Server recovered");
      isCrashed = false;
    }, 5000);
  }, SERVER_CRASH_INTERVAL_SECOND * 1000);
}

async function shutdown() {
  if (serverCrashTimer) clearTimeout(serverCrashTimer);
  await stopServer();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();
scheduleServerCrash();

console.log("Features:");
console.log("- Random events");
console.log("- Duplicate IDs");
console.log("- Malformed messages");
console.log(
  `- Crash every ${SERVER_CRASH_INTERVAL_SECOND} seconds & restart simulation`
);
