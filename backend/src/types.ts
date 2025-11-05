export interface Player {
  id: string;
  name: string;
  hearts: number;
  bombPositions: number[];
  isEliminated: boolean;
  isReady: boolean;
  isSpectator: boolean;
}

export interface Card {
  position: number;
  hasBomb: boolean;
  isRevealed: boolean;
  ownerId: string;
}

export interface Room {
  id: string;
  players: Map<string, Player>;
  gameStarted: boolean;
  currentTurnPlayerId: string | null;
  cardCount: number;
  turnTimeoutId: NodeJS.Timeout | null;
  stage: number;
  pickedCardsThisStage: Map<string, string[]>; // Changed from number[] to string[] (player IDs)
  turnCounter: number; // Track turn count within stage for proper rotation
  revealedCards: Map<string, Map<number, { hasBomb: boolean }>>; // Track all revealed cards for spectators
}

export interface TurnData {
  playerId: string;
  targetPlayerId: string;
  cardPosition: number;
}

export interface JoinRoomData {
  roomId: string;
  playerName: string;
}

export interface PlaceBombsData {
  positions: number[];
}

export interface ChooseCardData {
  targetPlayerId: string;
  cardPosition: number;
}
