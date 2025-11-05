#!/bin/bash

echo "🎮 Starting Hidden Bomb Card Game..."
echo ""

# Check if .env files exist
if [ ! -f "frontend/.env" ]; then
    echo "⚠️  Frontend not configured for LAN play."
    echo "Run ./setup-lan.sh first for LAN multiplayer."
    echo ""
    echo "Starting in local-only mode..."
    echo ""
fi

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup SIGINT SIGTERM

# Start backend
echo "🚀 Starting backend server..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a bit for backend to start
sleep 2

# Start frontend
echo "🚀 Starting frontend server..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Servers started!"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Wait for both processes
wait
