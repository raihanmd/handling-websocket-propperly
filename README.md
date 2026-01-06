# Multi Feed Dashboard With Websocket

Guide to run this project

- I assume you have `bun` installed

Scripts

```json
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "server": "bun run server/ws-server.ts"
  },
```

First you need to install dependencies

```bash
bun i
```

and you need to run ws server

```bash
bun run server
```

and lastly open the new terminal for run the nextjs, or you can build is first

```bash
bun dev
```

## Preview

Using WS with

- Random events
- Duplicate IDs
- Malformed messages
- Crash every 20 seconds & restart simulation

![Demo of Real-Time Feed](recording.gif)
