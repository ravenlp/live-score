# Live Score

A real-time multiplayer scoreboard. No accounts, no database — just create a game, share a code, and keep score together.

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Real-time | PartyKit |
| Font | Lilita One (Google Fonts) |

## How it works

### Session model

Each game is a **PartyKit room**. The room ID is the session code (e.g. `ABCD`). No database is involved — all state lives in the PartyKit server process for the lifetime of the room.

### Message protocol

Communication between client and server uses a simple JSON protocol over WebSocket.

**Client → Server**

| Message | Payload | Description |
|---|---|---|
| `ADD_PLAYER` | `{ id, name }` | Add a player to the session. Idempotent — ignored if a player with that ID already exists. |
| `UPDATE_SCORE` | `{ playerId, delta }` | Increment or decrement a player's score by `delta`. |

**Server → Client**

| Message | Payload | Description |
|---|---|---|
| `STATE` | `{ state: { players[] } }` | Full game state. Sent to a new connection on join, and broadcast to all connections after every mutation. |

### Player identity

Player IDs are generated client-side and stored in `sessionStorage` keyed by room code (`player-id:ABCD`). This means:

- Refreshing the page or reopening the same URL does **not** create a duplicate player.
- Opening the same URL in a different browser or device creates a new player.

### Score updates

Score button presses are **optimistically applied** to local React state before the server round-trip. The authoritative `STATE` broadcast from the server reconciles the value shortly after.

## Project structure

```
app/
  page.tsx                  # Home — create or join a game
  layout.tsx                # Root layout, font import
  globals.css               # Tailwind config + wood theme CSS classes
  game/
    [code]/
      page.tsx              # Game room — scoreboard view
      CopyCode.tsx          # Click-to-copy invite link component
  lib/
    types.ts                # Shared types (Player, GameState, ClientMessage, ServerMessage)
    useScoreboard.ts        # React hook — PartySocket lifecycle + state
    session.ts              # Utilities: generateCode, getOrCreatePlayerId
party/
  index.ts                  # PartyKit server — room state and message handlers
partykit.json               # PartyKit project config
```

## User flows

### Create a game

1. Visit `/`
2. Enter your name → click **NEW GAME**
3. A 4-letter code is generated client-side
4. Redirected to `/game/ABCD?name=Jorge`
5. On connect, `ADD_PLAYER` is sent once — you appear on the board

### Join a game

**Option A — direct:**
1. Visit `/`
2. Enter your name + a game code → click **JOIN GAME**
3. Redirected to `/game/ABCD?name=Jorge`

**Option B — invite link:**
1. From the game page, click the room code badge (header or bottom bar)
2. The URL `/?code=ABCD` is copied to clipboard
3. Recipient opens the link — the code field is pre-filled, **NEW GAME** is hidden
4. They enter their name and click **JOIN GAME**

### Scoring

- Any participant can press **+** or **−** on any player card
- The delta is applied locally (optimistic) and sent to the server
- The server broadcasts the new state to all connected clients

## Running locally

You need two processes — Next.js and the PartyKit dev server.

```bash
# Terminal 1 — PartyKit server (WebSocket, port 1999)
npm run dev:party

# Terminal 2 — Next.js (port 3000)
npm run dev
```

Then open `http://localhost:3000`.

## Deploying

**Next.js** — deploy to Vercel or any Node.js host.

**PartyKit** — deploy the party server separately:

```bash
npx partykit deploy
```

After deploying, update `NEXT_PUBLIC_PARTYKIT_HOST` in your environment to point to your deployed PartyKit host (e.g. `live-score.your-username.partykit.dev`).
