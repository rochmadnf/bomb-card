# 🎮 Hidden Bomb Card Game - Quick Reference

## 🚀 Super Quick Start (LAN Play)

```bash
./setup-lan.sh  # One-time setup
./start.sh      # Start game (or use 2 terminals as shown below)
```

## 📋 Step-by-Step LAN Setup

### 1️⃣ First Time Setup

```bash
./setup-lan.sh
```

This will:

- Find your LAN IP (e.g., 192.168.1.100)
- Install dependencies
- Create config files

### 2️⃣ Start Game

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Or use the all-in-one script:

```bash
./start.sh
```

### 3️⃣ Share URLs

Tell players to open on their phones/tablets:

```
http://YOUR_IP:5173/play
```

For display screen:

```
http://YOUR_IP:5173/display
```

## 🔧 Useful Commands

### Find Your IP

```bash
ip addr show           # Linux
hostname -I            # Linux (simple)
ifconfig | grep inet   # macOS
ipconfig               # Windows
```

### Update IP (if changed)

```bash
# Edit frontend/.env and change:
VITE_SERVER_URL=http://NEW_IP:3000

# Then restart frontend
```

### Check Ports

```bash
sudo lsof -i :3000    # Backend
sudo lsof -i :5173    # Frontend
```

### Firewall

```bash
sudo ufw allow 3000
sudo ufw allow 5173
```

## 📱 How to Play

### Mobile (/play)

1. Enter your name
2. Create room OR join with code
3. Wait for players (2-5 total)
4. Place 3 bombs on your cards
5. Take turns selecting opponent cards
6. Last player standing wins!

### Display (/display)

1. Enter room code
2. Watch the game live
3. See all players and bomb reveals

## 🎯 Game Rules

- **Players**: 2-5
- **Cards**: 9 per player
- **Bombs**: 3 per player
- **Hearts**: 3 × player count
- **Turn Timer**: 10 seconds
- **Win**: Last one with hearts > 0

## 🐛 Quick Fixes

**Can't connect?**

- Check same WiFi/network
- Allow firewall ports 3000, 5173
- Verify IP address

**Backend won't start?**

- Port 3000 in use? `sudo lsof -i :3000`
- Kill process: `kill -9 PID`

**Frontend shows wrong IP?**

- Edit `frontend/.env`
- Update `VITE_SERVER_URL`
- Restart frontend

## 📁 Important Files

```
setup-lan.sh          # LAN setup wizard
start.sh              # Start both servers
backend/.env          # Backend config
frontend/.env         # Frontend config (your IP here!)
LAN_SETUP.md          # Detailed LAN guide
README.md             # Full documentation
```

## 🎮 Example Session

**You (192.168.1.50):**

```bash
./setup-lan.sh        # Setup
./start.sh            # Start
```

**Friend 1 (phone):**

- Opens: `http://192.168.1.50:5173/play`
- Creates room "XYZ123"

**Friend 2-4 (phones):**

- Opens: `http://192.168.1.50:5173/play`
- Joins room "XYZ123"

**TV Screen:**

- Opens: `http://192.168.1.50:5173/display`
- Shows room "XYZ123"

**Everyone plays!** 💣🎉

---

Need help? Check `LAN_SETUP.md` for detailed troubleshooting!
