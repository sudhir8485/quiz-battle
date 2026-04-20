# ⚡ Quiz Battle Arena
## Real-Time Multiplayer Quiz Game

A distributed multiplayer quiz game built with **Node.js**, **Socket.io**, **React**, and **Redis** (Pub/Sub).

---

## 🏗️ Architecture

```
Client (React)  ←──WebSocket──→  Server (Node.js + Socket.io)
                                         │
                                   In-Memory Store
                                  (or Redis in prod)
```

**Distributed Concept:**
- Redis Pub/Sub handles event broadcasting across multiple server instances
- Redis stores game session state (room, players, scores)
- WebSockets enable real-time bidirectional communication
- Horizontally scalable: spin up multiple server instances behind a load balancer

---

## 📁 Project Structure

```
quiz-battle/
├── server/
│   ├── index.js         ← Main server (Express + Socket.io)
│   ├── questions.js     ← 15 quiz questions
│   └── package.json
├── client/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js           ← Main app + routing
│   │   ├── App.css          ← All styles
│   │   ├── index.js         ← React entry
│   │   ├── context/
│   │   │   └── SocketContext.js   ← Socket.io provider
│   │   ├── hooks/
│   │   │   └── useGame.js         ← Game state management
│   │   └── components/
│   │       ├── LobbyScreen.js     ← Room browser + join/create
│   │       ├── WaitingRoom.js     ← Pre-game lobby
│   │       ├── QuestionScreen.js  ← Live question UI
│   │       ├── Leaderboard.js     ← Score rankings
│   │       └── GameOverScreen.js  ← End screen
│   └── package.json
├── docker-compose.yml   ← Redis + full stack setup
└── README.md
```

---

## 🚀 Quick Start (No Redis)

The server runs with an in-memory store by default — no Redis needed to get started.

### 1. Start the Server
```bash
cd server
npm install
npm start
# Server runs on http://localhost:4000
```

### 2. Start the Client
```bash
cd client
npm install
npm start
# Client runs on http://localhost:3000
```

### 3. Play!
- Open `http://localhost:3000` in multiple browser tabs
- Create a room in one tab, join from others
- Click **Start Battle** and answer questions!

---

## 🐳 Docker Compose (with Redis)

```bash
docker-compose up --build
```

Then open `http://localhost:3000`.

---

## ⚙️ Enabling Redis (Production)

In `server/index.js`, uncomment the Redis client section:

```js
const { createClient } = require('redis');
const redis = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
await redis.connect();

// Redis Pub/Sub for multi-server broadcasting:
const publisher = redis.duplicate();
const subscriber = redis.duplicate();
await publisher.connect();
await subscriber.connect();

// Replace store.rooms.set(...) with:
await redis.hSet(`room:${roomId}`, JSON.stringify(room));

// Replace io.to(roomId).emit(...) with:
await publisher.publish(roomId, JSON.stringify({ event, data }));
```

---

## 🎮 Features

| Feature | Description |
|---|---|
| Real-time rooms | Create/join rooms with shareable codes |
| Live leaderboard | Updates after every question |
| Streak bonuses | Consecutive correct answers = bonus points |
| Timer | 15-second countdown per question |
| Early reveal | All answered → instant result |
| Host controls | Only host can start the game |
| Auto host transfer | If host leaves, next player becomes host |
| Reconnection | Socket.io handles reconnects automatically |

---

## 🔧 Technologies

| Layer | Tech |
|---|---|
| Frontend | React 18, Socket.io-client |
| Backend | Node.js, Express, Socket.io |
| Real-time | WebSockets (Socket.io) |
| State (dev) | In-memory Map |
| State (prod) | Redis (Pub/Sub + Hash + TTL) |
| Styling | Custom CSS (dark gaming theme) |
| Fonts | Bebas Neue + Space Grotesk |

---

## 📡 Socket.io Events

### Client → Server
| Event | Payload | Description |
|---|---|---|
| `createRoom` | `{ playerName, roomName }` | Create a new room |
| `joinRoom` | `{ roomId, playerName }` | Join existing room |
| `startGame` | `{ roomId }` | Host starts the game |
| `submitAnswer` | `{ roomId, answerIndex }` | Submit answer (0-3) |
| `leaveRoom` | `{ roomId }` | Leave room |

### Server → Client
| Event | Description |
|---|---|
| `roomsList` | List of open rooms |
| `roomCreated` | Room successfully created |
| `roomState` | Full room state update |
| `gameCountdown` | 3-2-1 countdown |
| `gameStarted` | Game is beginning |
| `newQuestion` | Next question data |
| `playerAnswered` | Someone answered (count only) |
| `questionResult` | Correct answer + scores |
| `gameOver` | Final leaderboard + winner |
| `error` | Error message |

---

## 🎓 Distributed Systems Concepts Demonstrated

1. **Pub/Sub messaging** — Redis Pub/Sub broadcasts events to all connected clients
2. **Session state** — Game rooms stored in Redis with TTL for auto-cleanup
3. **Real-time synchronization** — All players see questions simultaneously
4. **Horizontal scaling** — Multiple server instances share state via Redis
5. **Event-driven architecture** — All game logic triggered by socket events
6. **Fault tolerance** — Host reassignment on disconnect

---

*Built for PICT BE-IT Laboratory Practice - V | Mini Project*
