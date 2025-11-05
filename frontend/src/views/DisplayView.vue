<template>
    <div class="min-h-screen bg-gradient-to-br from-indigo-900 to-purple-900 p-8">
        <div class="max-w-7xl mx-auto">
            <h1 class="text-5xl font-bold text-white text-center mb-8">💣 Hidden Bomb Card Game</h1>

            <!-- Waiting for Room -->
            <div v-if="!room" class="text-center">
                <!-- Room List -->
                <div v-if="showRoomList" class="mb-8">
                    <h2 class="text-3xl font-bold text-white mb-6">Available Rooms</h2>
                    <div v-if="roomList.length === 0"
                        class="bg-white/10 backdrop-blur-md rounded-lg p-8 max-w-2xl mx-auto mb-6">
                        <p class="text-white/70 text-lg">No active rooms found</p>
                    </div>
                    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 max-w-5xl mx-auto">
                        <div v-for="roomItem in roomList" :key="roomItem.id" @click="selectRoom(roomItem.id)" :class="[
                            'bg-white/10 backdrop-blur-md rounded-lg p-6 cursor-pointer transition-all hover:bg-white/20 hover:scale-105',
                            roomCode === roomItem.id ? 'ring-4 ring-yellow-300' : ''
                        ]">
                            <div class="flex items-center justify-between mb-2">
                                <h3 class="text-2xl font-bold text-white">{{ roomItem.id }}</h3>
                                <span v-if="roomItem.gameStarted"
                                    class="px-2 py-1 rounded-full text-xs font-semibold bg-green-500 text-white">
                                    In Progress
                                </span>
                                <span v-else
                                    class="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-500 text-white">
                                    Waiting
                                </span>
                            </div>
                            <div class="text-white/80">
                                <p>👥 {{ roomItem.playerCount }} player{{ roomItem.playerCount !== 1 ? 's' : '' }}</p>
                                <p>🎮 Stage {{ roomItem.stage }}</p>
                            </div>
                        </div>
                    </div>
                    <button @click="showRoomList = false"
                        class="bg-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/30 mb-4">
                        Enter Room Code Manually
                    </button>
                </div>

                <!-- Manual Room Code Entry -->
                <div v-else class="bg-white/10 backdrop-blur-md rounded-lg p-8 max-w-md mx-auto">
                    <button @click="showRoomList = true; fetchRoomList()"
                        class="mb-4 text-white/70 hover:text-white flex items-center mx-auto">
                        ← Back to Room List
                    </button>
                    <p class="text-white text-xl mb-4">Enter Room Code to Spectate</p>
                    <input v-model="roomCode" type="text" placeholder="Room Code"
                        class="w-full px-4 py-3 border-2 border-white/30 rounded-lg bg-white/10 text-white placeholder-white/50 focus:border-white focus:outline-none uppercase" />
                    <button @click="joinAsSpectator"
                        class="w-full mt-4 bg-white text-purple-900 py-3 rounded-lg font-semibold hover:bg-gray-100">
                        Join
                    </button>
                </div>
            </div>

            <!-- Game Display -->
            <div v-else>
                <!-- Room Info -->
                <div class="bg-white/10 backdrop-blur-md rounded-lg p-6 mb-8">
                    <div class="flex items-center justify-between">
                        <div>
                            <h2 class="text-3xl font-bold text-white">Room: {{ room.id }}</h2>
                            <p class="text-white/70">Stage: {{ room.stage }}</p>
                        </div>
                        <div v-if="!room.gameStarted" class="text-yellow-300 text-xl">
                            ⏳ Waiting for game to start...
                        </div>
                        <div v-else-if="currentTurnPlayer" class="text-white text-xl">
                            🎯 {{ currentTurnPlayer.name }}'s Turn
                            <span class="ml-4 text-3xl font-bold text-yellow-300">{{ countdown }}s</span>
                        </div>
                    </div>
                </div>

                <!-- Players Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div v-for="player in room.players.filter(p => !p.isSpectator)" :key="player.id" :class="[
                        'bg-white/10 backdrop-blur-md rounded-lg p-6 transition-all',
                        player.isEliminated ? 'opacity-50' : '',
                        currentTurnPlayerId === player.id ? 'ring-4 ring-yellow-300' : ''
                    ]">
                        <!-- Player Header -->
                        <div class="flex items-center justify-between mb-4">
                            <h3 class="text-2xl font-bold text-white">{{ player.name }}</h3>
                            <div class="flex items-center space-x-2">
                                <span class="text-3xl">❤️</span>
                                <span class="text-2xl font-bold text-white">{{ player.hearts }}</span>
                            </div>
                        </div>

                        <!-- Status -->
                        <div class="mb-4">
                            <span v-if="!room.gameStarted" :class="[
                                'px-3 py-1 rounded-full text-sm font-semibold',
                                player.isReady ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'
                            ]">
                                {{ player.isReady ? '✓ Ready' : '⏳ Not Ready' }}
                            </span>
                            <span v-else-if="player.isEliminated"
                                class="px-3 py-1 rounded-full text-sm font-semibold bg-red-500 text-white">
                                ❌ Eliminated
                            </span>
                        </div>

                        <!-- Card Grid -->
                        <div v-if="room.gameStarted" class="grid grid-cols-3 gap-2">
                            <div v-for="i in room.cardCount" :key="i" class="aspect-square perspective-1000">
                                <div :class="[
                                    'relative w-full h-full transition-transform duration-500 transform-style-3d',
                                    flippedCards[player.id]?.[i - 1] ? 'rotate-y-180' : ''
                                ]">
                                    <!-- Front of card (hidden) -->
                                    <div
                                        class="absolute w-full h-full backface-hidden rounded-lg border-2 bg-white/20 border-white/30 flex items-center justify-center text-2xl text-white">
                                        {{ i }}
                                    </div>
                                    <!-- Back of card (revealed) -->
                                    <div :class="[
                                        'absolute w-full h-full backface-hidden rotate-y-180 rounded-lg border-2 flex items-center justify-center text-3xl',
                                        revealedCards[player.id]?.[i - 1]?.hasBomb
                                            ? 'bg-red-500 border-red-600 text-white animate-pulse'
                                            : 'bg-green-500 border-green-600 text-white'
                                    ]">
                                        {{ revealedCards[player.id]?.[i - 1]?.hasBomb ? '💣' : '✅' }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Game Over -->
                <div v-if="winner" class="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div class="bg-white rounded-lg p-12 text-center animate-bounce">
                        <h2 class="text-5xl font-bold mb-6">🎉 Game Over!</h2>
                        <p class="text-3xl mb-4">
                            Winner: <span class="text-purple-600 font-bold">{{ winner.name }}</span>
                        </p>
                    </div>
                </div>

                <!-- Latest Event Toast -->
                <div v-if="latestEvent"
                    class="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-2xl p-6 z-40 animate-bounce">
                    <p class="text-2xl font-bold"
                        :class="latestEvent.includes('💣') ? 'text-red-600' : 'text-green-600'">
                        {{ latestEvent }}
                    </p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { socketService, type Player, type Room, type RoomListItem } from '../services/socket';

const roomCode = ref('');
const room = ref<Room | null>(null);
const roomList = ref<RoomListItem[]>([]);
const showRoomList = ref(true);
const currentTurnPlayerId = ref<string | null>(null);
const countdown = ref(10);
const revealedBombs = ref<Record<string, number[]>>({});
const flippedCards = ref<Record<string, Record<number, boolean>>>({});
const revealedCards = ref<Record<string, Record<number, { hasBomb: boolean }>>>({});
const winner = ref<Player | null>(null);
const latestEvent = ref('');

let countdownInterval: number | null = null;
let eventTimeout: number | null = null;
let roomListInterval: number | null = null;

const currentTurnPlayer = computed(() => {
    return room.value?.players.find((p: Player) => p.id === currentTurnPlayerId.value);
});

const fetchRoomList = () => {
    socketService.getRoomList((data) => {
        roomList.value = data.rooms;
    });
};

const selectRoom = (roomId: string) => {
    roomCode.value = roomId;
};

const joinAsSpectator = () => {
    if (!roomCode.value.trim()) return;

    // Join room as spectator
    socketService.joinRoom(roomCode.value.toUpperCase(), 'Spectator', (data) => {
        if (data.success) {
            room.value = data.room;

            // Load existing revealed cards from the room state
            if (data.room.revealedCards) {
                // Initialize the revealed cards and flipped states from server data
                Object.keys(data.room.revealedCards).forEach((playerId) => {
                    if (!flippedCards.value[playerId]) {
                        flippedCards.value[playerId] = {};
                    }
                    if (!revealedCards.value[playerId]) {
                        revealedCards.value[playerId] = {};
                    }

                    const playerCards = data.room.revealedCards[playerId];
                    Object.keys(playerCards).forEach((position) => {
                        const pos = parseInt(position);
                        revealedCards.value[playerId][pos] = playerCards[pos];
                        flippedCards.value[playerId][pos] = true;
                    });
                });
            }
        }
    });
};

const startCountdown = (timeLimit: number) => {
    countdown.value = Math.floor(timeLimit / 1000);

    if (countdownInterval) {
        clearInterval(countdownInterval);
    }

    countdownInterval = window.setInterval(() => {
        countdown.value--;
        if (countdown.value <= 0 && countdownInterval) {
            clearInterval(countdownInterval);
        }
    }, 1000);
};

const showEvent = (message: string) => {
    latestEvent.value = message;

    if (eventTimeout) {
        clearTimeout(eventTimeout);
    }

    eventTimeout = window.setTimeout(() => {
        latestEvent.value = '';
    }, 3000);
};

const setupSocketListeners = () => {
    socketService.onPlayerJoined((data) => {
        room.value = data.room;
        showEvent(`${data.room.players[data.room.players.length - 1]?.name} joined!`);
    });

    socketService.onPlayerReady((data) => {
        room.value = data.room;
    });

    socketService.onGameStarted((data) => {
        room.value = data.room;
        showEvent('Game Started! 🎮');
    });

    socketService.onTurnStart((data) => {
        currentTurnPlayerId.value = data.playerId;
        startCountdown(data.timeLimit);
    });

    socketService.onCardResult((data) => {
        if (countdownInterval) {
            clearInterval(countdownInterval);
        }

        // Initialize if needed
        if (!flippedCards.value[data.targetPlayerId]) {
            flippedCards.value[data.targetPlayerId] = {};
        }
        if (!revealedCards.value[data.targetPlayerId]) {
            revealedCards.value[data.targetPlayerId] = {};
        }

        // Store the reveal info
        revealedCards.value[data.targetPlayerId][data.cardPosition] = { hasBomb: data.hasBomb };

        // Trigger flip animation
        flippedCards.value[data.targetPlayerId][data.cardPosition] = true;

        // Keep old tracking for backward compatibility
        if (data.hasBomb) {
            if (!revealedBombs.value[data.targetPlayerId]) {
                revealedBombs.value[data.targetPlayerId] = [];
            }
            revealedBombs.value[data.targetPlayerId].push(data.cardPosition);
        }

        const playerName = room.value?.players.find((p: Player) => p.id === data.playerId)?.name;
        const message = data.hasBomb
            ? `${playerName} hit a 💣 BOMB!`
            : `${playerName} is safe! ✅`;
        showEvent(message);
    });

    socketService.onPlayerUpdateStatus((data) => {
        room.value = data.room;
    });

    socketService.onGameEnd((data) => {
        winner.value = data.winner;
        showEvent(`${data.winner.name} wins! 🎉`);
    });

    socketService.onTurnAutoChose(() => {
        showEvent(`Time's up! Auto-selected card.`);
    });

    socketService.onPlayerLeft((data) => {
        room.value = data.room;
        showEvent('A player left the game');
    });
};

onMounted(() => {
    socketService.connect();
    setupSocketListeners();

    // Fetch room list initially
    fetchRoomList();

    // Auto-refresh room list every 3 seconds when viewing room list
    roomListInterval = window.setInterval(() => {
        if (showRoomList.value && !room.value) {
            fetchRoomList();
        }
    }, 3000);
});

onUnmounted(() => {
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
    if (eventTimeout) {
        clearTimeout(eventTimeout);
    }
    if (roomListInterval) {
        clearInterval(roomListInterval);
    }
    socketService.disconnect();
});
</script>

<style scoped>
.perspective-1000 {
    perspective: 1000px;
}

.transform-style-3d {
    transform-style: preserve-3d;
}

.backface-hidden {
    backface-visibility: hidden;
}

.rotate-y-180 {
    transform: rotateY(180deg);
}
</style>
