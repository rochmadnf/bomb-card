#!/bin/bash

echo "🌐 Setting up Hidden Bomb Card Game for LAN Play"
echo "================================================="
echo ""

# Detect LAN IP address
echo "🔍 Detecting your LAN IP address..."
echo ""

# Try to get LAN IP (works on Linux)
LAN_IP=$(ip -4 addr show | grep -oP '(?<=inet\s)\d+(\.\d+){3}' | grep -v '127.0.0.1' | head -n 1)

if [ -z "$LAN_IP" ]; then
    echo "⚠️  Could not auto-detect LAN IP."
    echo "Please find your LAN IP manually:"
    echo "  - Linux: ip addr show"
    echo "  - macOS: ifconfig | grep 'inet '"
    echo "  - Windows: ipconfig"
    echo ""
    read -p "Enter your LAN IP address (e.g., 192.168.1.100): " LAN_IP
else
    echo "✅ Detected LAN IP: $LAN_IP"
    read -p "Is this correct? (Y/n): " confirm
    if [[ $confirm == "n" || $confirm == "N" ]]; then
        read -p "Enter your LAN IP address: " LAN_IP
    fi
fi

echo ""
echo "📝 Creating configuration files..."

# Create backend .env
cat > backend/.env << EOF
PORT=2313
HOST=0.0.0.0
EOF

echo "✅ Created backend/.env"

# Create frontend .env
cat > frontend/.env << EOF
VITE_SERVER_URL=http://${LAN_IP}:2313
EOF

echo "✅ Created frontend/.env"
echo ""

echo "📦 Installing dependencies..."
echo ""

# Install backend
echo "Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "================================================="
echo "✅ LAN Setup Complete!"
echo "================================================="
echo ""
echo "🎮 To start the game:"
echo ""
echo "1. Start Backend (Terminal 1):"
echo "   cd backend && npm run dev"
echo ""
echo "2. Start Frontend (Terminal 2):"
echo "   cd frontend && npm run dev"
echo ""
echo "3. Access on devices:"
echo "   📱 Mobile (Play):    http://${LAN_IP}:5173/play"
echo "   🖥️  Desktop (Display): http://${LAN_IP}:5173/display"
echo ""
echo "💡 Share these URLs with other players on your LAN!"
echo ""
echo "🔥 Make sure:"
echo "   - All devices are on the same network"
echo "   - Firewall allows ports 3000 and 5173"
echo ""
