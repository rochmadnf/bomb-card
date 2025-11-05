import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import { GameManager } from "./gameManager";
import { JoinRoomData, PlaceBombsData, ChooseCardData, Player } from "./types";

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const gameManager = new GameManager();

// Helper function to serialize player data (hide bombs from others)
function serializePlayer(player: Player, isOwner: boolean = false) {
  return {
    id: player.id,
    name: player.name,
    hearts: player.hearts,
    bombPositions: isOwner ? player.bombPositions : [],
    isEliminated: player.isEliminated,
    isReady: player.isReady,
    isSpectator: player.isSpectator,
  };
}

function serializeRoom(room: any, requestingPlayerId?: string) {
  const players: any[] = [];
  room.players.forEach((player: Player) => {
    players.push(serializePlayer(player, player.id === requestingPlayerId));
  });

  // Convert revealed cards Map to plain object for JSON serialization
  const revealedCardsObj: Record<
    string,
    Record<number, { hasBomb: boolean }>
  > = {};
  room.revealedCards.forEach(
    (cardMap: Map<number, { hasBomb: boolean }>, playerId: string) => {
      revealedCardsObj[playerId] = {};
      cardMap.forEach((value: { hasBomb: boolean }, position: number) => {
        revealedCardsObj[playerId][position] = value;
      });
    }
  );

  return {
    id: room.id,
    players,
    gameStarted: room.gameStarted,
    currentTurnPlayerId: room.currentTurnPlayerId,
    cardCount: room.cardCount,
    stage: room.stage,
    revealedCards: revealedCardsObj,
  };
}

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("room:list", () => {
    const rooms = gameManager.getAllRooms();
    const roomList = rooms.map((room) => ({
      id: room.id,
      playerCount: Array.from(room.players.values()).filter(
        (p) => !p.isSpectator
      ).length,
      gameStarted: room.gameStarted,
      stage: room.stage,
    }));
    socket.emit("room:list", { rooms: roomList });
  });

  socket.on("room:create", () => {
    const roomId = gameManager.createRoom();
    socket.emit("room:created", { roomId });
    console.log("Room created:", roomId);
  });

  socket.on("room:join", (data: JoinRoomData) => {
    const { roomId, playerName } = data;
    const result = gameManager.joinRoom(roomId, socket.id, playerName);

    if (result.success && result.room) {
      socket.join(roomId);

      // Send room data to the joining player
      socket.emit("room:joined", {
        success: true,
        room: serializeRoom(result.room, socket.id),
      });

      // Notify all players in the room
      io.to(roomId).emit("room:playerJoined", {
        room: serializeRoom(result.room),
      });

      console.log(`Player ${playerName} joined room ${roomId}`);
    } else {
      socket.emit("room:joined", {
        success: false,
        error: result.error,
      });
    }
  });

  socket.on("bomb:place", (data: PlaceBombsData) => {
    const room = gameManager.getRoomByPlayerId(socket.id);
    if (!room) {
      socket.emit("bomb:placed", { success: false, error: "Room not found" });
      return;
    }

    const result = gameManager.placeBombs(room.id, socket.id, data.positions);
    socket.emit("bomb:placed", result);

    if (result.success) {
      // Notify all players in the room
      io.to(room.id).emit("room:playerReady", {
        playerId: socket.id,
        room: serializeRoom(room),
      });

      // Check if all players are ready to start the game
      if (gameManager.canStartGame(room.id)) {
        const startResult = gameManager.startGame(room.id);
        if (startResult.success) {
          io.to(room.id).emit("game:started", {
            room: serializeRoom(room),
          });

          // Start the first turn
          setTimeout(() => {
            startNextTurn(room.id);
          }, 1000);
        }
      }

      console.log(`Player ${socket.id} placed bombs in room ${room.id}`);
    }
  });

  socket.on("turn:chooseCard", (data: ChooseCardData) => {
    const room = gameManager.getRoomByPlayerId(socket.id);
    if (!room) {
      socket.emit("turn:cardChosen", {
        success: false,
        error: "Room not found",
      });
      return;
    }

    const result = gameManager.chooseCard(
      room.id,
      socket.id,
      data.targetPlayerId,
      data.cardPosition
    );

    if (result.success) {
      // Broadcast the result to all players
      io.to(room.id).emit("card:result", {
        playerId: socket.id,
        targetPlayerId: data.targetPlayerId,
        cardPosition: data.cardPosition,
        hasBomb: result.hasBomb,
      });

      // Update player status
      io.to(room.id).emit("player:updateStatus", {
        room: serializeRoom(room),
      });

      // Check for winner
      const winner = gameManager.getWinner(room.id);
      if (winner) {
        io.to(room.id).emit("game:end", {
          winner: serializePlayer(winner),
        });
        console.log(`Game ended in room ${room.id}. Winner: ${winner.name}`);

        // Delete room after 5 seconds to allow players to see the winner
        setTimeout(() => {
          gameManager.deleteRoom(room.id);
          console.log(`Room ${room.id} deleted after game ended`);
        }, 5000);
      } else {
        // Start next turn
        setTimeout(() => {
          startNextTurn(room.id);
        }, 2000);
      }
    } else {
      socket.emit("turn:cardChosen", result);
    }
  });

  socket.on("disconnect", () => {
    const room = gameManager.getRoomByPlayerId(socket.id);
    if (room) {
      gameManager.removePlayer(room.id, socket.id);
      io.to(room.id).emit("room:playerLeft", {
        playerId: socket.id,
        room: serializeRoom(room),
      });
      console.log(`Player ${socket.id} left room ${room.id}`);
    }
    console.log("Client disconnected:", socket.id);
  });
});

function startNextTurn(roomId: string) {
  const turnData = gameManager.getNextTurn(roomId);
  if (!turnData) {
    return; // Game over or invalid state
  }

  const room = gameManager.getRoom(roomId);
  if (!room) {
    return;
  }

  // Emit turn start event
  io.to(roomId).emit("turn:start", {
    playerId: turnData.playerId,
    targetPlayerId: turnData.targetPlayerId,
    timeLimit: gameManager.getTurnTimeLimit(),
  });

  // Set timeout for auto-choose
  const timeoutId = setTimeout(() => {
    const autoResult = gameManager.autoChooseCard(roomId);
    if (autoResult.success) {
      // Broadcast auto-choose result
      io.to(roomId).emit("turn:autoChose", {
        playerId: autoResult.playerId,
        targetPlayerId: autoResult.targetPlayerId,
        cardPosition: autoResult.cardPosition,
      });

      io.to(roomId).emit("card:result", {
        playerId: autoResult.playerId,
        targetPlayerId: autoResult.targetPlayerId,
        cardPosition: autoResult.cardPosition,
        hasBomb: autoResult.hasBomb,
      });

      io.to(roomId).emit("player:updateStatus", {
        room: serializeRoom(room),
      });

      // Check for winner
      const winner = gameManager.getWinner(roomId);
      if (winner) {
        io.to(roomId).emit("game:end", {
          winner: serializePlayer(winner),
        });

        // Delete room after 5 seconds to allow players to see the winner
        setTimeout(() => {
          gameManager.deleteRoom(roomId);
          console.log(`Room ${roomId} deleted after game ended`);
        }, 5000);
      } else {
        setTimeout(() => {
          startNextTurn(roomId);
        }, 2000);
      }
    }
  }, gameManager.getTurnTimeLimit());

  gameManager.setTurnTimeout(roomId, timeoutId);
}

const PORT = process.env.PORT || 2313;
const HOST = process.env.HOST || "0.0.0.0"; // Listen on all network interfaces

httpServer.listen(PORT, HOST, () => {
  console.log(`Server running on ${HOST}:${PORT}`);
  console.log(`Local: http://localhost:${PORT}`);
  console.log(`Network: Use your LAN IP address on port ${PORT}`);
});
