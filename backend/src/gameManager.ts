import { Room, Player, TurnData } from "./types";

export class GameManager {
  private rooms: Map<string, Room> = new Map();
  private readonly TURN_TIME_LIMIT = 10000; // 10 seconds
  private readonly BOMBS_PER_PLAYER = 3;
  private readonly DEFAULT_CARD_COUNT = 9;

  createRoom(): string {
    const roomId = this.generateRoomCode();
    const room: Room = {
      id: roomId,
      players: new Map(),
      gameStarted: false,
      currentTurnPlayerId: null,
      cardCount: this.DEFAULT_CARD_COUNT,
      turnTimeoutId: null,
      stage: 1,
      pickedCardsThisStage: new Map(),
    };
    this.rooms.set(roomId, room);
    return roomId;
  }

  joinRoom(
    roomId: string,
    playerId: string,
    playerName: string
  ): { success: boolean; error?: string; room?: Room } {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { success: false, error: "Room not found" };
    }

    // Check if joining as spectator (game already started or name is "Spectator")
    const isSpectator =
      room.gameStarted || playerName.toLowerCase().includes("spectator");

    if (!isSpectator && room.gameStarted) {
      return { success: false, error: "Game already started" };
    }

    // Count actual players (not spectators)
    const actualPlayers = Array.from(room.players.values()).filter(
      (p) => !p.isSpectator
    );
    if (!isSpectator && actualPlayers.length >= 5) {
      return { success: false, error: "Room is full" };
    }

    const player: Player = {
      id: playerId,
      name: playerName,
      hearts: 0, // Will be set when game starts
      bombPositions: [],
      isEliminated: false,
      isReady: isSpectator, // Spectators are always "ready"
      isSpectator: isSpectator,
    };
    room.players.set(playerId, player);
    return { success: true, room };
  }

  placeBombs(
    roomId: string,
    playerId: string,
    positions: number[]
  ): { success: boolean; error?: string } {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { success: false, error: "Room not found" };
    }

    const player = room.players.get(playerId);
    if (!player) {
      return { success: false, error: "Player not found" };
    }

    if (positions.length !== this.BOMBS_PER_PLAYER) {
      return {
        success: false,
        error: `Must place exactly ${this.BOMBS_PER_PLAYER} bombs`,
      };
    }

    if (positions.some((pos) => pos < 0 || pos >= room.cardCount)) {
      return { success: false, error: "Invalid bomb position" };
    }

    if (new Set(positions).size !== positions.length) {
      return { success: false, error: "Duplicate bomb positions" };
    }

    player.bombPositions = positions;
    player.isReady = true;

    return { success: true };
  }

  canStartGame(roomId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) {
      return false;
    }

    // Only count actual players (not spectators)
    const actualPlayers = Array.from(room.players.values()).filter(
      (p) => !p.isSpectator
    );
    if (actualPlayers.length < 2) {
      return false;
    }

    // All actual players must be ready
    return actualPlayers.every((p) => p.isReady);
  }

  startGame(roomId: string): { success: boolean; error?: string } {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { success: false, error: "Room not found" };
    }

    if (!this.canStartGame(roomId)) {
      return { success: false, error: "Not all players are ready" };
    }

    // Count actual players (not spectators)
    const actualPlayers = Array.from(room.players.values()).filter(
      (p) => !p.isSpectator
    );

    // Set hearts: (total players - 1) × 3
    const heartsPerPlayer = (actualPlayers.length - 1) * 3;

    room.players.forEach((player) => {
      if (!player.isSpectator) {
        player.hearts = heartsPerPlayer;
      }
    });

    room.gameStarted = true;
    return { success: true };
  }

  getNextTurn(roomId: string): TurnData | null {
    const room = this.rooms.get(roomId);
    if (!room || !room.gameStarted) {
      return null;
    }

    // Only consider actual players (not spectators) who are not eliminated
    const activePlayers = Array.from(room.players.values()).filter(
      (p) => !p.isEliminated && !p.isSpectator
    );
    if (activePlayers.length <= 1) {
      return null; // Game over
    }

    // Find current player
    let currentPlayerIndex = 0;
    if (room.currentTurnPlayerId) {
      currentPlayerIndex = activePlayers.findIndex(
        (p) => p.id === room.currentTurnPlayerId
      );
      currentPlayerIndex = (currentPlayerIndex + 1) % activePlayers.length;
    }

    const currentPlayer = activePlayers[currentPlayerIndex];
    room.currentTurnPlayerId = currentPlayer.id;

    // Find opponent who hasn't been picked this stage by current player
    const pickedByCurrentPlayer =
      room.pickedCardsThisStage.get(currentPlayer.id) || [];
    const pickedPlayerIds = pickedByCurrentPlayer
      .map((idx) => activePlayers[idx]?.id)
      .filter(Boolean);

    const availableOpponents = activePlayers.filter(
      (p) => p.id !== currentPlayer.id && !pickedPlayerIds.includes(p.id)
    );

    if (availableOpponents.length === 0) {
      // Current player has picked from all opponents, move to next stage
      room.stage++;
      room.pickedCardsThisStage.clear();
      return this.getNextTurn(roomId); // Recursive call for next stage
    }

    const targetPlayer = availableOpponents[0];

    return {
      playerId: currentPlayer.id,
      targetPlayerId: targetPlayer.id,
      cardPosition: -1, // To be chosen by player
    };
  }

  chooseCard(
    roomId: string,
    playerId: string,
    targetPlayerId: string,
    cardPosition: number
  ): {
    success: boolean;
    hasBomb: boolean;
    error?: string;
  } {
    const room = this.rooms.get(roomId);
    if (!room) {
      return { success: false, hasBomb: false, error: "Room not found" };
    }

    const player = room.players.get(playerId);
    const targetPlayer = room.players.get(targetPlayerId);

    if (!player || !targetPlayer) {
      return { success: false, hasBomb: false, error: "Player not found" };
    }

    if (room.currentTurnPlayerId !== playerId) {
      return { success: false, hasBomb: false, error: "Not your turn" };
    }

    if (cardPosition < 0 || cardPosition >= room.cardCount) {
      return { success: false, hasBomb: false, error: "Invalid card position" };
    }

    const hasBomb = targetPlayer.bombPositions.includes(cardPosition);

    if (hasBomb) {
      player.hearts--;
      if (player.hearts <= 0) {
        player.isEliminated = true;
      }
    }

    // Track that this player picked from this opponent
    const activePlayers = Array.from(room.players.values()).filter(
      (p) => !p.isEliminated
    );
    const targetPlayerIndex = activePlayers.findIndex(
      (p) => p.id === targetPlayerId
    );

    if (!room.pickedCardsThisStage.has(playerId)) {
      room.pickedCardsThisStage.set(playerId, []);
    }
    room.pickedCardsThisStage.get(playerId)!.push(targetPlayerIndex);

    // Clear timeout if exists
    if (room.turnTimeoutId) {
      clearTimeout(room.turnTimeoutId);
      room.turnTimeoutId = null;
    }

    return { success: true, hasBomb };
  }

  autoChooseCard(roomId: string): {
    success: boolean;
    playerId?: string;
    targetPlayerId?: string;
    cardPosition?: number;
    hasBomb?: boolean;
    error?: string;
  } {
    const room = this.rooms.get(roomId);
    if (!room || !room.currentTurnPlayerId) {
      return { success: false, error: "Invalid game state" };
    }

    const currentPlayer = room.players.get(room.currentTurnPlayerId);
    if (!currentPlayer) {
      return { success: false, error: "Player not found" };
    }

    const activePlayers = Array.from(room.players.values()).filter(
      (p) => !p.isEliminated
    );
    const pickedByCurrentPlayer =
      room.pickedCardsThisStage.get(currentPlayer.id) || [];
    const pickedPlayerIds = pickedByCurrentPlayer
      .map((idx) => activePlayers[idx]?.id)
      .filter(Boolean);

    const availableOpponents = activePlayers.filter(
      (p) => p.id !== currentPlayer.id && !pickedPlayerIds.includes(p.id)
    );

    if (availableOpponents.length === 0) {
      return { success: false, error: "No available opponents" };
    }

    const targetPlayer = availableOpponents[0];
    const randomCardPosition = Math.floor(Math.random() * room.cardCount);

    const result = this.chooseCard(
      roomId,
      currentPlayer.id,
      targetPlayer.id,
      randomCardPosition
    );

    return {
      success: result.success,
      playerId: currentPlayer.id,
      targetPlayerId: targetPlayer.id,
      cardPosition: randomCardPosition,
      hasBomb: result.hasBomb,
      error: result.error,
    };
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  getRoomByPlayerId(playerId: string): Room | undefined {
    for (const room of this.rooms.values()) {
      if (room.players.has(playerId)) {
        return room;
      }
    }
    return undefined;
  }

  removePlayer(roomId: string, playerId: string): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.players.delete(playerId);
      if (room.players.size === 0) {
        this.rooms.delete(roomId);
      }
    }
  }

  setTurnTimeout(roomId: string, timeoutId: NodeJS.Timeout): void {
    const room = this.rooms.get(roomId);
    if (room) {
      room.turnTimeoutId = timeoutId;
    }
  }

  getWinner(roomId: string): Player | null {
    const room = this.rooms.get(roomId);
    if (!room) {
      return null;
    }

    // Only consider actual players (not spectators)
    const activePlayers = Array.from(room.players.values()).filter(
      (p) => !p.isEliminated && !p.isSpectator
    );
    return activePlayers.length === 1 ? activePlayers[0] : null;
  }

  private generateRoomCode(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  getTurnTimeLimit(): number {
    return this.TURN_TIME_LIMIT;
  }
}
