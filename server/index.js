const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const questions = require('./questions');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// ─── In-memory store (replaces Redis for zero-install demo) ──────────────────
// In production, replace this with Redis client calls as shown in comments.
//
// Redis equivalent setup:
//   const { createClient } = require('redis');
//   const redis = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
//   await redis.connect();
//
// Then replace store.rooms with redis.hSet / redis.hGet / redis.hGetAll
// and use redis.publish / redis.subscribe for cross-server Pub/Sub.

const store = {
  rooms: new Map(),   // roomId -> Room object
  players: new Map()  // socketId -> { playerName, roomId }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getRandomQuestions(count = 10) {
  return shuffleArray(questions).slice(0, count);
}

function createRoom(hostId, hostName, roomName) {
  const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
  const room = {
    id: roomId,
    name: roomName || `${hostName}'s Room`,
    host: hostId,
    players: {
      [hostId]: { id: hostId, name: hostName, score: 0, answered: false, answer: null, streak: 0 }
    },
    status: 'waiting',   // waiting | countdown | playing | finished
    questions: [],
    currentQuestion: -1,
    questionTimer: null,
    countdownTimer: null,
    answers: {},
    maxPlayers: 8,
    questionCount: 10,
    timePerQuestion: 15  // seconds
  };
  store.rooms.set(roomId, room);
  return room;
}

function getRoomSummary(room) {
  return {
    id: room.id,
    name: room.name,
    host: room.host,
    playerCount: Object.keys(room.players).length,
    maxPlayers: room.maxPlayers,
    status: room.status
  };
}

function getLeaderboard(room) {
  return Object.values(room.players)
    .sort((a, b) => b.score - a.score)
    .map((p, i) => ({ ...p, rank: i + 1 }));
}

function broadcastRooms() {
  const roomList = [];
  store.rooms.forEach(room => {
    if (room.status === 'waiting') roomList.push(getRoomSummary(room));
  });
  io.emit('roomsList', roomList);
}

// ─── Question Engine ───────────────────────────────────────────────────────────

function startQuestion(roomId) {
  const room = store.rooms.get(roomId);
  if (!room) return;

  room.currentQuestion++;

  if (room.currentQuestion >= room.questions.length) {
    endGame(roomId);
    return;
  }

  // Reset per-question state
  Object.values(room.players).forEach(p => {
    p.answered = false;
    p.answer = null;
  });
  room.answers = {};

  const q = room.questions[room.currentQuestion];
  const questionData = {
    index: room.currentQuestion,
    total: room.questions.length,
    question: q.question,
    options: q.options,
    category: q.category,
    points: q.points,
    timeLimit: room.timePerQuestion
  };

  io.to(roomId).emit('newQuestion', questionData);

  // Auto-advance when timer expires
  room.questionTimer = setTimeout(() => {
    revealAnswer(roomId);
  }, room.timePerQuestion * 1000);
}

function revealAnswer(roomId) {
  const room = store.rooms.get(roomId);
  if (!room) return;

  clearTimeout(room.questionTimer);

  const q = room.questions[room.currentQuestion];

  // Award scores
  const results = {};
  Object.values(room.players).forEach(p => {
    const correct = p.answer === q.correct;
    if (correct) {
      const bonus = p.streak > 0 ? Math.min(p.streak * 10, 50) : 0;
      const earned = q.points + bonus;
      p.score += earned;
      p.streak++;
      results[p.id] = { correct: true, earned, streak: p.streak };
    } else {
      p.streak = 0;
      results[p.id] = { correct: false, earned: 0, streak: 0 };
    }
  });

  io.to(roomId).emit('questionResult', {
    correctAnswer: q.correct,
    explanation: null,
    results,
    leaderboard: getLeaderboard(room)
  });

  // Next question after 4 seconds
  setTimeout(() => {
    startQuestion(roomId);
  }, 4000);
}

function endGame(roomId) {
  const room = store.rooms.get(roomId);
  if (!room) return;
  room.status = 'finished';

  io.to(roomId).emit('gameOver', {
    leaderboard: getLeaderboard(room),
    winner: getLeaderboard(room)[0]
  });

  broadcastRooms();

  // Clean up room after 5 minutes
  setTimeout(() => {
    store.rooms.delete(roomId);
  }, 5 * 60 * 1000);
}

// ─── Socket.io Events ──────────────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`[+] Connected: ${socket.id}`);

  // Send room list on connect
  const roomList = [];
  store.rooms.forEach(room => {
    if (room.status === 'waiting') roomList.push(getRoomSummary(room));
  });
  socket.emit('roomsList', roomList);

  // ── Create Room ──
  socket.on('createRoom', ({ playerName, roomName }) => {
    if (!playerName?.trim()) return socket.emit('error', { message: 'Name required' });

    const room = createRoom(socket.id, playerName.trim(), roomName?.trim());
    store.players.set(socket.id, { playerName: playerName.trim(), roomId: room.id });

    socket.join(room.id);
    socket.emit('roomCreated', { roomId: room.id, room: getRoomSummary(room) });
    socket.emit('roomState', { room: { ...room, players: Object.values(room.players) } });
    broadcastRooms();
    console.log(`Room created: ${room.id} by ${playerName}`);
  });

  // ── Join Room ──
  socket.on('joinRoom', ({ roomId, playerName }) => {
    if (!playerName?.trim()) return socket.emit('error', { message: 'Name required' });

    const room = store.rooms.get(roomId?.toUpperCase());
    if (!room) return socket.emit('error', { message: 'Room not found' });
    if (room.status !== 'waiting') return socket.emit('error', { message: 'Game already started' });
    if (Object.keys(room.players).length >= room.maxPlayers) return socket.emit('error', { message: 'Room is full' });

    const player = { id: socket.id, name: playerName.trim(), score: 0, answered: false, answer: null, streak: 0 };
    room.players[socket.id] = player;
    store.players.set(socket.id, { playerName: playerName.trim(), roomId: room.id });

    socket.join(room.id);
    socket.emit('roomJoined', { roomId: room.id });
    io.to(room.id).emit('roomState', { room: { ...room, players: Object.values(room.players) } });
    io.to(room.id).emit('playerJoined', { player });
    broadcastRooms();
  });

  // ── Start Game ──
  socket.on('startGame', ({ roomId }) => {
    const room = store.rooms.get(roomId);
    if (!room) return socket.emit('error', { message: 'Room not found' });
    if (room.host !== socket.id) return socket.emit('error', { message: 'Only host can start' });
    if (Object.keys(room.players).length < 1) return socket.emit('error', { message: 'Need at least 1 player' });

    room.questions = getRandomQuestions(room.questionCount);
    room.status = 'countdown';
    room.currentQuestion = -1;

    io.to(roomId).emit('gameCountdown', { countdown: 3 });
    broadcastRooms();

    let count = 3;
    const cd = setInterval(() => {
      count--;
      if (count > 0) {
        io.to(roomId).emit('gameCountdown', { countdown: count });
      } else {
        clearInterval(cd);
        room.status = 'playing';
        io.to(roomId).emit('gameStarted', { totalQuestions: room.questions.length });
        startQuestion(roomId);
      }
    }, 1000);
  });

  // ── Submit Answer ──
  socket.on('submitAnswer', ({ roomId, answerIndex }) => {
    const room = store.rooms.get(roomId);
    if (!room || room.status !== 'playing') return;

    const player = room.players[socket.id];
    if (!player || player.answered) return;

    player.answered = true;
    player.answer = answerIndex;

    socket.emit('answerReceived', { answerIndex });

    // Notify room that someone answered (not who/what)
    io.to(roomId).emit('playerAnswered', {
      playerId: socket.id,
      answeredCount: Object.values(room.players).filter(p => p.answered).length,
      totalCount: Object.keys(room.players).length
    });

    // If everyone answered, reveal early
    const allAnswered = Object.values(room.players).every(p => p.answered);
    if (allAnswered) {
      clearTimeout(room.questionTimer);
      revealAnswer(roomId);
    }
  });

  // ── Leave Room ──
  socket.on('leaveRoom', ({ roomId }) => {
    handleLeave(socket, roomId);
  });

  // ── Disconnect ──
  socket.on('disconnect', () => {
    const playerData = store.players.get(socket.id);
    if (playerData) {
      handleLeave(socket, playerData.roomId);
    }
    console.log(`[-] Disconnected: ${socket.id}`);
  });
});

function handleLeave(socket, roomId) {
  const room = store.rooms.get(roomId);
  if (!room) return;

  const player = room.players[socket.id];
  delete room.players[socket.id];
  store.players.delete(socket.id);
  socket.leave(roomId);

  if (Object.keys(room.players).length === 0) {
    clearTimeout(room.questionTimer);
    store.rooms.delete(roomId);
    broadcastRooms();
    return;
  }

  // Transfer host if needed
  if (room.host === socket.id) {
    room.host = Object.keys(room.players)[0];
    io.to(roomId).emit('hostChanged', { newHost: room.host });
  }

  io.to(roomId).emit('playerLeft', { playerId: socket.id, playerName: player?.name });
  io.to(roomId).emit('roomState', { room: { ...room, players: Object.values(room.players) } });
  broadcastRooms();
}

// ─── REST Endpoints ────────────────────────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ status: 'ok', rooms: store.rooms.size, players: store.players.size });
});

app.get('/rooms', (req, res) => {
  const rooms = [];
  store.rooms.forEach(room => rooms.push(getRoomSummary(room)));
  res.json(rooms);
});

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`\n🎮 Quiz Battle Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`\n💡 Note: Using in-memory store.`);
  console.log(`   To use Redis, install & start Redis then uncomment redis client code.\n`);
});
