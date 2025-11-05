import { io, Socket } from "socket.io-client";

export interface Player {
  id: string;
  name: string;
  hearts: number;
  bombPositions: number[];
  isEliminated: boolean;
  isReady: boolean;
  isSpectator: boolean;
}

export interface Room {
  id: string;
  players: Player[];
  gameStarted: boolean;
  currentTurnPlayerId: string | null;
  cardCount: number;
  stage: number;
  revealedCards: Record<string, Record<number, { hasBomb: boolean }>>;
}

export interface RoomListItem {
  id: string;
  playerCount: number;
  gameStarted: boolean;
  stage: number;
}

class SocketService {
  private socket: Socket | null = null;

  connect() {
    // Use VITE_SERVER_URL environment variable or default to localhost
    const serverUrl =
      import.meta.env.VITE_SERVER_URL || "http://localhost:3000";
    this.socket = io(serverUrl, {
      transports: ["websocket", "polling"],
    });
    return this.socket;
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getRoomList(callback: (data: { rooms: RoomListItem[] }) => void) {
    if (this.socket) {
      this.socket.emit("room:list");
      this.socket.once("room:list", callback);
    }
  }

  createRoom(callback: (data: { roomId: string }) => void) {
    if (this.socket) {
      this.socket.emit("room:create");
      this.socket.once("room:created", callback);
    }
  }

  joinRoom(roomId: string, playerName: string, callback: (data: any) => void) {
    if (this.socket) {
      this.socket.emit("room:join", { roomId, playerName });
      this.socket.once("room:joined", callback);
    }
  }

  placeBombs(positions: number[], callback: (data: any) => void) {
    if (this.socket) {
      this.socket.emit("bomb:place", { positions });
      this.socket.once("bomb:placed", callback);
    }
  }

  chooseCard(targetPlayerId: string, cardPosition: number) {
    if (this.socket) {
      this.socket.emit("turn:chooseCard", { targetPlayerId, cardPosition });
    }
  }

  onPlayerJoined(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("room:playerJoined", callback);
    }
  }

  onPlayerReady(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("room:playerReady", callback);
    }
  }

  onGameStarted(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("game:started", callback);
    }
  }

  onTurnStart(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("turn:start", callback);
    }
  }

  onCardResult(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("card:result", callback);
    }
  }

  onPlayerUpdateStatus(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("player:updateStatus", callback);
    }
  }

  onGameEnd(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("game:end", callback);
    }
  }

  onTurnAutoChose(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("turn:autoChose", callback);
    }
  }

  onPlayerLeft(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("room:playerLeft", callback);
    }
  }
}

export const socketService = new SocketService();
