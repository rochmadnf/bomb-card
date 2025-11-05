# 🌐 LAN Play Quick Start Guide

## TL;DR - Quick Setup

```bash
./setup-lan.sh
```

Then run in two terminals:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Share the URLs shown with your players! 🎮

---

## Detailed LAN Setup

### Step 1: Find Your LAN IP Address

Your LAN IP is the address of your computer on your local network.

**Linux:**

```bash
ip addr show
# or
hostname -I
```

**macOS:**

```bash
ifconfig | grep "inet "
```

**Windows:**

```bash
ipconfig
```

Look for an address like `192.168.1.100` or `10.0.0.50` (not 127.0.0.1)

### Step 2: Configure the Application

**Option A: Automated (Recommended)**

```bash
./setup-lan.sh
```

**Option B: Manual**

Create `frontend/.env`:

```env
VITE_SERVER_URL=http://192.168.1.100:3000
```

_(Replace 192.168.1.100 with your actual LAN IP)_

Create `backend/.env`:

```env
PORT=3000
HOST=0.0.0.0
```

### Step 3: Install Dependencies

If you used `setup-lan.sh`, this is already done. Otherwise:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### Step 4: Start the Servers

**Terminal 1 - Backend:**

```bash
cd backend
npm run dev
```

You should see:

```
Server running on 0.0.0.0:3000
Local: http://localhost:3000
Network: Use your LAN IP address on port 3000
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

You should see:

```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.100:5173/
```

### Step 5: Share URLs with Players

Give these addresses to other players on your network:

**Mobile Players (2-5 people):**

```
http://YOUR_LAN_IP:5173/play
```

Example: `http://192.168.1.100:5173/play`

**Desktop Display (1 screen for spectating):**

```
http://YOUR_LAN_IP:5173/display
```

Example: `http://192.168.1.100:5173/display`

---

## Troubleshooting

### Problem: Players can't connect

**Check 1: Same Network**

- All devices must be on the same WiFi/LAN
- Check WiFi SSID or network name

**Check 2: Firewall**

Allow ports 3000 and 5173:

**Linux (UFW):**

```bash
sudo ufw allow 3000
sudo ufw allow 5173
```

**Linux (firewalld):**

```bash
sudo firewall-cmd --add-port=3000/tcp --permanent
sudo firewall-cmd --add-port=5173/tcp --permanent
sudo firewall-cmd --reload
```

**Windows:**

```
Windows Defender Firewall → Advanced Settings → Inbound Rules
→ New Rule → Port → TCP → 3000, 5173 → Allow
```

**Check 3: Correct IP**

```bash
# Verify your IP hasn't changed
ip addr show  # Linux
ipconfig      # Windows
```

**Check 4: Backend is running**

```bash
# On the server computer, test:
curl http://localhost:3000
```

**Check 5: Frontend .env file**

```bash
# Check frontend/.env contains correct IP:
cat frontend/.env
# Should show: VITE_SERVER_URL=http://YOUR_LAN_IP:3000
```

### Problem: Connection refused

- Make sure backend started successfully
- Check that PORT 3000 is not already in use
- Restart both servers

### Problem: WebSocket connection failed

- Check that firewall allows WebSocket connections
- Make sure `VITE_SERVER_URL` uses `http://` not `https://`
- Verify backend is running on `0.0.0.0` not `127.0.0.1`

### Problem: IP address keeps changing

If your router assigns dynamic IPs, you can:

1. **Set a static IP** in your router settings (DHCP reservation)
2. **Update .env file** each time IP changes:

   ```bash
   # Find new IP
   ip addr show

   # Update frontend/.env
   echo "VITE_SERVER_URL=http://NEW_IP:3000" > frontend/.env

   # Restart frontend
   cd frontend && npm run dev
   ```

---

## Network Requirements

✅ All devices on same WiFi/LAN network  
✅ Server computer has static or reserved IP  
✅ Firewall allows ports 3000 and 5173  
✅ Router allows local device communication

---

## Testing Your Setup

### 1. Test Backend (on server computer)

```bash
curl http://localhost:3000
```

Should not give "connection refused"

### 2. Test Frontend (on server computer)

```bash
curl http://localhost:5173
```

Should return HTML

### 3. Test from Another Device

```bash
# Replace 192.168.1.100 with your LAN IP
curl http://192.168.1.100:5173
curl http://192.168.1.100:3000
```

### 4. Test in Browser

From another device on the same network:

```
http://YOUR_LAN_IP:5173/play
```

You should see the game interface!

---

## Example Game Session

**Host Computer (192.168.1.100):**

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

**Player 1 (Phone - 192.168.1.101):**

- Opens: `http://192.168.1.100:5173/play`
- Creates room, gets code "ABC123"

**Player 2-5 (Phones/Tablets):**

- Open: `http://192.168.1.100:5173/play`
- Enter room code "ABC123"
- Enter their names

**Display Screen (TV/Monitor):**

- Opens: `http://192.168.1.100:5173/display`
- Enter room code "ABC123"
- Shows live game for everyone to watch

---

## Quick Command Reference

```bash
# Find LAN IP
ip addr show | grep "inet " | grep -v 127.0.0.1

# Setup for LAN
./setup-lan.sh

# Start backend
cd backend && npm run dev

# Start frontend
cd frontend && npm run dev

# Check if ports are in use
sudo lsof -i :3000
sudo lsof -i :5173

# Allow firewall (Ubuntu/Debian)
sudo ufw allow 3000
sudo ufw allow 5173

# Test connectivity
curl http://YOUR_LAN_IP:5173
```

---

🎮 **Ready to Play!** Share your LAN URLs and enjoy the game!
