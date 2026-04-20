#!/bin/bash
# ── Quiz Battle Arena - Quick Start ──────────────────────────────
echo ""
echo "⚡  QUIZ BATTLE ARENA - Starting up..."
echo ""

# Install server deps
echo "📦 Installing server dependencies..."
cd server && npm install --silent
cd ..

# Install client deps
echo "📦 Installing client dependencies..."
cd client && npm install --silent
cd ..

echo ""
echo "🚀 Starting server on http://localhost:4000"
echo "🌐 Starting client on http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers."
echo ""

# Run both concurrently
(cd server && npm start) &
SERVER_PID=$!

(cd client && npm start) &
CLIENT_PID=$!

# Trap Ctrl+C to kill both
trap "kill $SERVER_PID $CLIENT_PID 2>/dev/null; echo 'Stopped.'; exit 0" INT

wait
