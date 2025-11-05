# 💣 Hidden Bomb Card Game

A real-time multiplayer card game built with Vue 3, Express, TypeScript, and Socket.IO. Players strategically place bombs on cards and try to avoid triggering their opponents' bombs!

**🌐 Designed for LAN multiplayer** - Play with friends on your local network!

## 🚀 Quick Start (LAN Play)

```bash
git clone <repository-url>
cd hidden-bomb-card
./setup-lan.sh    # Auto-configures for LAN
./start.sh        # Starts both servers
```

Share `http://YOUR_IP:5173/play` with players! 🎮

> See [QUICK_START.md](QUICK_START.md) for the fastest setup guide  
> See [LAN_SETUP.md](LAN_SETUP.md) for detailed LAN configuration

## 🎮 Game Rules

- **Players**: 2-5 players
- **Cards**: 9 cards per player (dynamic)
- **Bombs**: Each player places 3 bombs on their cards
- **Hearts**: (number of players - 1) × 3 (starting health)
  - 2 players: 3 hearts each
  - 3 players: 6 hearts each
  - 4 players: 9 hearts each
  - 5 players: 12 hearts each
- **Spectators**: Can join anytime to watch without affecting gameplay
- **Objective**: Be the last player standing!

### How to Play

1. **Setup Phase**: All players join a room and place 3 bombs on their card positions
2. **Game Phase**: Players take turns selecting cards from opponents
3. **Turn Timer**: 10 seconds to choose a card (auto-selects if time runs out)
4. **Bomb Hit**: Lose 1 heart if you pick a bomb
5. **Elimination**: When hearts reach 0, you're out
6. **Victory**: Last player remaining wins!

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- All devices on the same WiFi/LAN network

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd hidden-bomb-card
   ```

2. **For LAN Play (Recommended) - Use the automated setup script**

   ```bash
   ./setup-lan.sh
   ```

   This will:

   - Auto-detect your LAN IP address
   - Create configuration files
   - Install all dependencies
   - Show you the URLs to share with other players

3. **For Local Play Only - Manual installation**

   Install backend dependencies:

   ```bash
   cd backend
   npm install
   ```

   Install frontend dependencies:

   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

#### LAN Play (Multiplayer on your network)

After running `./setup-lan.sh`, start both servers:

1. **Start the backend server** (Terminal 1)

   ```bash
   cd backend
   npm run dev
   ```

   Server will listen on `0.0.0.0:3000` (accessible from LAN)

2. **Start the frontend development server** (Terminal 2)

   ```bash
   cd frontend
   npm run dev
   ```

   Frontend will be accessible at `http://YOUR_LAN_IP:5173`

3. **Share these URLs with players:**
   - Mobile: `http://YOUR_LAN_IP:5173/play`
   - Display: `http://YOUR_LAN_IP:5173/display`

#### Local Play (Single computer only)

1. **Start the backend server**

   ```bash
   cd backend
   npm run dev
   ```

   The server will run on `http://localhost:3000`

2. **Start the frontend development server** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```
   The app will run on `http://localhost:5173`

### Manual LAN Configuration

If you prefer to configure manually:

1. **Find your LAN IP address:**

   - Linux: `ip addr show` or `hostname -I`
   - macOS: `ifconfig | grep "inet "`
   - Windows: `ipconfig`

2. **Create `frontend/.env` file:**

   ```env
   VITE_SERVER_URL=http://YOUR_LAN_IP:3000
   ```

   Replace `YOUR_LAN_IP` with your actual IP (e.g., 192.168.1.100)

3. **Create `backend/.env` file (optional):**

   ```env
   PORT=3000
   HOST=0.0.0.0
   ```

4. **Make sure your firewall allows:**
   - Port 3000 (backend)
   - Port 5173 (frontend)

### Building for Production

**Backend:**

```bash
cd backend
npm run build
npm start
```

**Frontend:**

```bash
cd frontend
npm run build
npm run preview
```

## 📱 Routes

- `/play` - Mobile interface for players to join and play the game
- `/display` - Desktop spectator view showing all players and game state

## 🏗️ Technology Stack

### Backend

- **Express**: Web server framework
- **TypeScript**: Type-safe JavaScript
- **Socket.IO**: Real-time bidirectional communication
- **Node.js**: JavaScript runtime

### Frontend

- **Vue 3**: Progressive JavaScript framework
- **Vite**: Next-generation frontend tooling
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS v4**: Utility-first CSS framework
- **Socket.IO Client**: Real-time client library
- **Vue Router**: Official router for Vue.js

## 🎯 Features

### Mobile Player Interface (`/play`)

- ✅ Create or join game rooms with codes
- ✅ Place bombs during setup phase
- ✅ Visual card selection interface
- ✅ Real-time countdown timer (10 seconds)
- ✅ Hearts/life tracking
- ✅ Auto-selection when time runs out
- ✅ Spectator mode when eliminated
- ✅ Result notifications (bomb hits/misses)

### Desktop Display Interface (`/display`)

- ✅ Spectator view of all players
- ✅ Real-time card layout display
- ✅ Bomb reveals when triggered
- ✅ Live heart/status updates
- ✅ Turn indicator with countdown
- ✅ Game stage tracking
- ✅ Winner announcement

## 🔧 Development

### Project Structure

```
hidden-bomb-card/
├── backend/
│   ├── src/
│   │   ├── server.ts          # Main server file
│   │   ├── gameManager.ts     # Game logic and state management
│   │   └── types.ts           # TypeScript type definitions
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── views/
│   │   │   ├── PlayView.vue   # Mobile player interface
│   │   │   └── DisplayView.vue # Desktop spectator view
│   │   ├── services/
│   │   │   └── socket.ts      # Socket.IO client service
│   │   ├── App.vue
│   │   ├── main.ts
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
└── README.md
```

### Socket Events

#### Client → Server

- `room:create` - Create a new game room
- `room:join` - Join an existing room
- `bomb:place` - Submit bomb positions
- `turn:chooseCard` - Select a card during turn

#### Server → Client

- `room:created` - Room creation confirmation
- `room:joined` - Join confirmation with room data
- `room:playerJoined` - New player joined notification
- `room:playerReady` - Player finished placing bombs
- `game:started` - Game begins
- `turn:start` - New turn with countdown
- `turn:autoChose` - Auto-selection occurred
- `card:result` - Card selection result (bomb/safe)
- `player:updateStatus` - Player status update
- `game:end` - Game over with winner

## 🎨 Design Highlights

- **Mobile-First**: Optimized touch interface for card selection
- **Real-Time Updates**: Instant synchronization across all devices
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Visual Feedback**: Animations and toast notifications for game events
- **Tailwind CSS v4**: Modern utility-first styling
- **Dark Mode**: Gradient backgrounds for immersive experience

## 🐛 Troubleshooting

### Backend won't start

- Ensure port 3000 is not in use
- Check Node.js version (v18+)
- Verify all dependencies are installed

### Frontend won't connect

- Verify backend is running on port 3000
- Check browser console for connection errors
- Ensure Socket.IO connection is established

### Game not starting

- All players must place bombs (3 each)
- Minimum 2 players required
- Check that all players clicked "Confirm"

## 📄 License

MIT

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ using Vue 3, Express, TypeScript, and Socket.IO
