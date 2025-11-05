# 🎮 Game Flow Diagram

## Phase 1: Setup

```
Player 1 (Mobile /play)
│
├─> Enter Name: "Alice"
├─> Click "Create Room"
│
└─> Room Created: "ABC123"
    └─> Waiting Room Screen
        ├─> Shows: Room Code "ABC123"
        ├─> Shows: Players List (1/5)
        └─> Button: "Place Bombs"

Player 2-5 (Mobile /play)
│
├─> Enter Name: "Bob", "Carol", "Dave"
├─> Enter Room Code: "ABC123"
├─> Click "Join Room"
│
└─> Joined Room "ABC123"
    └─> All players see updated list

Spectator (Desktop /display)
│
├─> Enter Room Code: "ABC123"
├─> Click "Join"
│
└─> Spectator View
    └─> Shows all players in waiting room
```

## Phase 2: Bomb Placement

```
Each Player:
│
├─> Click "Place Bombs"
├─> See 3×3 Grid (Cards 1-9)
├─> Select 3 cards (turn red with 💣)
├─> Click "Confirm"
│
└─> Status: "Ready ✓"

When ALL players ready:
│
└─> Server broadcasts "game:started"
    └─> All players → Game Screen
    └─> Display → Shows all player grids
```

## Phase 3: Gameplay Loop

```
Turn Sequence:
│
├─> Server: "turn:start"
│   ├─> Current Player: Alice
│   ├─> Target Player: Bob
│   ├─> Time Limit: 10s
│   │
│   ├─> Alice's Screen:
│   │   ├─> "Your Turn!"
│   │   ├─> Shows Bob's 9 cards (all hidden)
│   │   ├─> Countdown: 10...9...8...
│   │   └─> Player clicks card #5
│   │
│   └─> Display Screen:
│       ├─> Highlights Alice (yellow ring)
│       ├─> Shows countdown
│       └─> Shows all players watching
│
├─> Alice selects Card #5
│   └─> Server checks if Card #5 has bomb
│
├─> Case A: NO BOMB
│   ├─> Server: "card:result" { hasBomb: false }
│   ├─> All screens show: "Alice is safe! ✅"
│   └─> Alice keeps all hearts
│
├─> Case B: HAS BOMB 💣
│   ├─> Server: "card:result" { hasBomb: true }
│   ├─> All screens show: "Alice hit a 💣 BOMB!"
│   ├─> Alice loses 1 heart (❤️ 8 → 7)
│   ├─> Display: Card #5 reveals 💣
│   │
│   └─> If hearts = 0:
│       ├─> Alice eliminated
│       ├─> Alice → Spectator mode
│       └─> Display shows "❌ Eliminated"
│
└─> Next Turn
    ├─> Wait 2 seconds
    └─> Repeat for next player
```

## Phase 4: Turn Timeout

```
If player doesn't select within 10s:
│
├─> Server: "turn:autoChose"
├─> Random card selected automatically
├─> Shows toast: "Time's up! Auto-selected card X"
└─> Continue with result (bomb/safe)
```

## Phase 5: Stage Progression

```
Stage 1:
├─> Player 1 → picks from Player 2
├─> Player 2 → picks from Player 3
├─> Player 3 → picks from Player 1
└─> All players picked once

Stage 2:
├─> Player 1 → picks from Player 3
├─> Player 2 → picks from Player 1
├─> Player 3 → picks from Player 2
└─> All players picked twice

Stage 3+:
└─> Continue until 1 player remains
```

## Phase 6: Game End

```
When only 1 player has hearts > 0:
│
├─> Server: "game:end" { winner: "Alice" }
│
├─> Mobile (/play):
│   └─> Shows "🎉 Game Over!"
│       └─> "Winner: Alice"
│       └─> Button: "New Game"
│
└─> Display (/display):
    └─> Modal overlay
        └─> "🎉 Game Over!"
        └─> "Winner: Alice"
```

## Socket Event Flow

```
Client → Server:
├─> room:create
├─> room:join { roomId, playerName }
├─> bomb:place { positions: [0,4,8] }
└─> turn:chooseCard { targetPlayerId, cardPosition }

Server → Client:
├─> room:created { roomId }
├─> room:joined { success, room }
├─> room:playerJoined { room }
├─> room:playerReady { playerId, room }
├─> game:started { room }
├─> turn:start { playerId, targetPlayerId, timeLimit }
├─> turn:autoChose { playerId, targetPlayerId, cardPosition }
├─> card:result { playerId, targetPlayerId, cardPosition, hasBomb }
├─> player:updateStatus { room }
├─> game:end { winner }
└─> room:playerLeft { playerId, room }
```

## Real-Time State Updates

```
All screens update instantly when:
├─> Player joins
├─> Player places bombs
├─> Game starts
├─> Turn changes
├─> Card selected
├─> Bomb revealed
├─> Hearts change
├─> Player eliminated
└─> Winner declared
```

## Example Game (3 Players)

```
Setup:
├─> Alice, Bob, Carol join room "XYZ789"
├─> All place 3 bombs each
└─> Each starts with 9 hearts (3 × 3 players)

Turn 1: Alice vs Bob
├─> Alice picks Bob's Card #3
├─> 💣 BOMB! Alice: 9 → 8 hearts
└─> Wait 2s

Turn 2: Bob vs Carol
├─> Bob picks Carol's Card #7
├─> ✅ SAFE! Bob: 9 hearts
└─> Wait 2s

Turn 3: Carol vs Alice
├─> Carol picks Alice's Card #1
├─> ✅ SAFE! Carol: 9 hearts
└─> Wait 2s

...continues...

Later:
├─> Alice: 0 hearts → ELIMINATED
├─> Bob: 3 hearts
└─> Carol: 5 hearts

Final Turns (Bob vs Carol):
├─> Bob: 3 → 2 → 1 → 0 hearts → ELIMINATED
└─> Carol: 5 hearts → WINNER! 🎉
```

---

This flow represents the complete game cycle from start to finish!
