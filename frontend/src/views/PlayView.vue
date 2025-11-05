<template>
    <div class="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 p-4">
        <!-- Home Screen -->
        <div v-if="gameState === 'home'" class="max-w-4xl mx-auto mt-10">
            <h1 class="text-4xl font-bold text-white text-center mb-8">💣 Hidden Bomb</h1>

            <!-- Room List -->
            <div v-if="showRoomList" class="mb-8">
                <h2 class="text-2xl font-bold text-white mb-4 text-center">Ruang Tersedia</h2>
                <div v-if="roomList.length === 0" class="bg-white/90 rounded-lg shadow-xl p-8 max-w-md mx-auto mb-6">
                    <p class="text-gray-600 text-center">Tidak ada ruang aktif ditemukan</p>
                </div>
                <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div v-for="roomItem in roomList" :key="roomItem.id" @click="selectRoomToJoin(roomItem.id)" :class="[
                        'bg-white/90 rounded-lg shadow-xl p-4 cursor-pointer transition-all hover:bg-white hover:scale-105',
                        roomCode === roomItem.id ? 'ring-4 ring-yellow-400' : ''
                    ]">
                        <div class="flex items-center justify-between mb-2">
                            <h3 class="text-xl font-bold text-purple-600">{{ roomItem.id }}</h3>
                            <span v-if="roomItem.gameStarted"
                                class="px-2 py-1 rounded-full text-xs font-semibold bg-green-500 text-white">
                                Sedang Berlangsung
                            </span>
                            <span v-else class="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-500 text-white">
                                Menunggu
                            </span>
                        </div>
                        <div class="text-gray-600">
                            <p>👥 {{ roomItem.playerCount }} / 5 pemain</p>
                            <p>🎮 Stage {{ roomItem.stage }}</p>
                        </div>
                    </div>
                </div>
                <div class="max-w-md mx-auto">
                    <button @click="showRoomList = false"
                        class="w-full bg-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/30 mb-4">
                        Buat Ruang Baru atau Masukkan Kode
                    </button>
                </div>
            </div>

            <!-- Manual Entry -->
            <div v-else class="bg-white rounded-lg shadow-xl p-6 space-y-4 max-w-md mx-auto">
                <button @click="showRoomList = true; fetchRoomList()"
                    class="mb-2 text-purple-600 hover:text-purple-800 flex items-center mx-auto">
                    ← Kembali ke Ruang Tunggu
                </button>
                <input v-model="playerName" type="text" placeholder="Masukkan nama..."
                    class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none" />
                <input v-model="roomCode" type="text" placeholder="Masukkan kode ruang (opsional)"
                    class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none uppercase" />
                <button @click="joinOrCreateRoom" :disabled="!playerName.trim()"
                    class="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
                    {{ roomCode ? 'Gabung Ruang' : 'Buat Ruang' }}
                </button>
                <p v-if="error" class="text-red-500 text-sm text-center">{{ error }}</p>
            </div>
        </div>

        <!-- Waiting Room -->
        <div v-if="gameState === 'waiting'" class="max-w-md mx-auto mt-10">
            <div class="bg-white rounded-lg shadow-xl p-6">
                <h2 class="text-2xl font-bold text-center mb-4">Ruang: {{ room?.id }}</h2>
                <p class="text-center text-gray-600 mb-6">Menunggu pemain lain...</p>

                <div class="space-y-2 mb-6">
                    <div v-for="player in room?.players.filter(p => !p.isSpectator)" :key="player.id"
                        class="flex items-center justify-between p-3 bg-gray-100 rounded-lg">
                        <span class="font-semibold">{{ player.name }}</span>
                        <span v-if="player.isReady" class="text-green-600">✓ Siap</span>
                        <span v-else class="text-yellow-600">⏳ Belum Siap</span>
                    </div>
                </div>

                <p class="text-sm text-gray-600 text-center mb-4">
                    {{room?.players.filter(p => !p.isSpectator).length || 0}} / 5 pemain
                </p>

                <button v-if="!isReady && !myPlayer?.isSpectator" @click="gameState = 'placing'"
                    class="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700">
                    Tempatkan Bom
                </button>
                <p v-else-if="!myPlayer?.isSpectator" class="text-center text-green-600 font-semibold">
                    Menunggu pemain lain...
                </p>
                <p v-else class="text-center text-blue-600 font-semibold">
                    👁️ Mode Spectator - Menonton...
                </p>
            </div>
        </div>

        <!-- Bomb Placement -->
        <div v-if="gameState === 'placing'" class="max-w-md mx-auto mt-10">
            <div class="bg-white rounded-lg shadow-xl p-6">
                <h2 class="text-2xl font-bold text-center mb-2">Tempatkan Bom Anda</h2>
                <p class="text-center text-gray-600 mb-6">Pilih 3 kartu untuk menyembunyikan bom</p>

                <div class="grid grid-cols-3 gap-3 mb-6">
                    <div v-for="i in (room?.cardCount || 9)" :key="i" @click="toggleBomb(i - 1)" :class="[
                        'aspect-square rounded-lg border-4 cursor-pointer flex items-center justify-center text-4xl transition-all',
                        selectedBombs.includes(i - 1)
                            ? 'bg-red-500 border-red-600 text-white'
                            : 'bg-gray-100 border-gray-300 hover:border-purple-400'
                    ]">
                        {{ selectedBombs.includes(i - 1) ? '💣' : i }}
                    </div>
                </div>

                <p class="text-center mb-4">
                    <span :class="selectedBombs.length === 3 ? 'text-green-600' : 'text-gray-600'">
                        {{ selectedBombs.length }} / 3 bombs placed
                    </span>
                </p>

                <button @click="confirmBombs" :disabled="selectedBombs.length !== 3"
                    class="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
                    Confirm
                </button>
            </div>
        </div>

        <!-- Game Playing -->
        <div v-if="gameState === 'playing'" class="max-w-md mx-auto mt-10">
            <!-- Player Status -->
            <div class="bg-white rounded-lg shadow-xl p-4 mb-4">
                <div class="flex items-center justify-between">
                    <h3 class="text-lg font-bold">{{ myPlayer?.name }}</h3>
                    <div class="flex items-center space-x-2">
                        <span class="text-2xl">❤️</span>
                        <span class="text-xl font-bold">{{ myPlayer?.hearts || 0 }}</span>
                    </div>
                </div>
                <div class="mt-2 text-sm text-gray-600">
                    Stage: {{ room?.stage || 1 }}
                </div>
            </div>

            <!-- Turn Info -->
            <div v-if="!myPlayer?.isEliminated" class="bg-white rounded-lg shadow-xl p-4 mb-4">
                <div v-if="isMyTurn" class="text-center">
                    <p class="text-lg font-semibold text-purple-600 mb-2">Giliranmu.</p>
                    <p class="text-gray-600">Pilih kartu dari {{ currentTargetPlayer?.name }}</p>
                    <div class="mt-2">
                        <span class="text-3xl font-bold text-red-600">{{ countdown }}</span>
                        <span class="text-sm text-gray-600">detik</span>
                    </div>
                </div>
                <div v-else class="text-center text-gray-600">
                    <p>Giliran {{ currentTurnPlayer?.name }}...</p>
                </div>
            </div>

            <!-- Opponent Cards -->
            <div v-if="isMyTurn && currentTargetPlayer" class="bg-white rounded-lg shadow-xl p-6">
                <h3 class="text-lg font-bold text-center mb-4">Kartu milik {{ currentTargetPlayer.name }}</h3>
                <div class="grid grid-cols-3 gap-3">
                    <div v-for="i in (room?.cardCount || 9)" :key="i" class="aspect-square perspective-1000">
                        <div @click="selectCard(i - 1)" :class="[
                            'relative w-full h-full cursor-pointer transition-transform duration-500 transform-style-3d',
                            flippedCards[currentTargetPlayer.id]?.[i - 1] ? 'rotate-y-180' : ''
                        ]">
                            <!-- Front of card (hidden) -->
                            <div
                                class="absolute w-full h-full backface-hidden rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 border-4 border-blue-600 flex items-center justify-center text-4xl text-white hover:scale-105 transition-transform">
                                ?
                            </div>
                            <!-- Back of card (revealed) -->
                            <div :class="[
                                'absolute w-full h-full backface-hidden rotate-y-180 rounded-lg border-4 flex items-center justify-center text-6xl',
                                revealedCards[currentTargetPlayer.id]?.[i - 1]?.hasBomb
                                    ? 'bg-red-500 border-red-600'
                                    : 'bg-green-500 border-green-600'
                            ]">
                                {{ revealedCards[currentTargetPlayer.id]?.[i - 1]?.hasBomb ? '💣' : '✅' }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Spectator Mode -->
            <div v-if="myPlayer?.isEliminated" class="bg-white rounded-lg shadow-xl p-6">
                <h3 class="text-xl font-bold text-center text-red-600 mb-4">You're Out!</h3>
                <p class="text-center text-gray-600">Watch the game continue...</p>
            </div>

            <!-- All Players Status -->
            <div class="bg-white rounded-lg shadow-xl p-4 mt-4">
                <h3 class="text-lg font-bold mb-3">Players</h3>
                <div class="space-y-2">
                    <div v-for="player in room?.players.filter((p: Player) => !p.isSpectator)" :key="player.id" :class="[
                        'flex items-center justify-between p-2 rounded-lg',
                        player.isEliminated ? 'bg-gray-200 opacity-50' : 'bg-gray-100'
                    ]">
                        <span class="font-semibold">{{ player.name }}</span>
                        <div class="flex items-center space-x-2">
                            <span>❤️ {{ player.hearts }}</span>
                            <span v-if="player.isEliminated" class="text-red-600 text-xs">OUT</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Game Over -->
        <div v-if="gameState === 'gameOver'" class="max-w-md mx-auto mt-20">
            <div class="bg-white rounded-lg shadow-xl p-8 text-center">
                <h2 class="text-3xl font-bold mb-4">🎉 Game Over!</h2>
                <p class="text-xl mb-6">Winner: <span class="font-bold text-purple-600">{{ winner?.name }}</span></p>
                <button @click="resetGame"
                    class="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700">
                    New Game
                </button>
            </div>
        </div>

        <!-- Result Toast -->
        <div v-if="showResult"
            class="fixed top-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-2xl p-4 animate-bounce z-50">
            <p class="text-xl font-bold" :class="resultMessage.includes('💣') ? 'text-red-600' : 'text-green-600'">
                {{ resultMessage }}
            </p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { socketService, type Player, type Room, type RoomListItem } from '../services/socket';

const gameState = ref<'home' | 'waiting' | 'placing' | 'playing' | 'gameOver'>('home');
const playerName = ref('');
const roomCode = ref('');
const error = ref('');
const room = ref<Room | null>(null);
const roomList = ref<RoomListItem[]>([]);
const showRoomList = ref(true);
const selectedBombs = ref<number[]>([]);
const isReady = ref(false);
const myPlayerId = ref('');
const countdown = ref(10);
const currentTurnPlayerId = ref<string | null>(null);
const currentTargetPlayerId = ref<string | null>(null);
const winner = ref<Player | null>(null);
const showResult = ref(false);
const resultMessage = ref('');
const flippedCards = ref<Record<string, Record<number, boolean>>>({});
const revealedCards = ref<Record<string, Record<number, { hasBomb: boolean }>>>({});

let countdownInterval: number | null = null;
let roomListInterval: number | null = null;

const myPlayer = computed(() => {
    return room.value?.players.find(p => p.id === myPlayerId.value);
});

const isMyTurn = computed(() => {
    return currentTurnPlayerId.value === myPlayerId.value;
});

const currentTurnPlayer = computed(() => {
    return room.value?.players.find(p => p.id === currentTurnPlayerId.value);
});

const currentTargetPlayer = computed(() => {
    return room.value?.players.find(p => p.id === currentTargetPlayerId.value);
});

const fetchRoomList = () => {
    socketService.getRoomList((data) => {
        roomList.value = data.rooms;
    });
};

const selectRoomToJoin = (selectedRoomId: string) => {
    roomCode.value = selectedRoomId;
    showRoomList.value = false;
    // If player name is not set, keep the form visible for name entry
    // Otherwise, auto-join might be too fast - let them review
};

const joinOrCreateRoom = () => {
    error.value = '';

    if (roomCode.value.trim()) {
        // Join existing room
        socketService.joinRoom(roomCode.value.toUpperCase(), playerName.value, (data) => {
            if (data.success) {
                room.value = data.room;
                myPlayerId.value = socketService.getSocket()?.id || '';
                gameState.value = 'waiting';
            } else {
                error.value = data.error || 'Failed to join room';
            }
        });
    } else {
        // Create new room
        socketService.createRoom((data) => {
            roomCode.value = data.roomId;
            // Auto-join the created room
            socketService.joinRoom(data.roomId, playerName.value, (joinData) => {
                if (joinData.success) {
                    room.value = joinData.room;
                    myPlayerId.value = socketService.getSocket()?.id || '';
                    gameState.value = 'waiting';
                }
            });
        });
    }
};

const toggleBomb = (position: number) => {
    const index = selectedBombs.value.indexOf(position);
    if (index > -1) {
        selectedBombs.value.splice(index, 1);
    } else if (selectedBombs.value.length < 3) {
        selectedBombs.value.push(position);
    }
};

const confirmBombs = () => {
    socketService.placeBombs(selectedBombs.value, (data) => {
        if (data.success) {
            isReady.value = true;
            gameState.value = 'waiting';
        } else {
            error.value = data.error || 'Failed to place bombs';
        }
    });
};

const selectCard = (position: number) => {
    if (isMyTurn.value && currentTargetPlayerId.value) {
        socketService.chooseCard(currentTargetPlayerId.value, position);
    }
};

const startCountdown = (timeLimit: number) => {
    countdown.value = Math.floor(timeLimit / 1000);

    if (countdownInterval) {
        clearInterval(countdownInterval);
    }

    countdownInterval = window.setInterval(() => {
        countdown.value--;
        if (countdown.value <= 0) {
            if (countdownInterval) {
                clearInterval(countdownInterval);
            }
        }
    }, 1000);
};

const showResultToast = (message: string) => {
    resultMessage.value = message;
    showResult.value = true;
    setTimeout(() => {
        showResult.value = false;
    }, 2000);
};

const resetGame = () => {
    gameState.value = 'home';
    playerName.value = '';
    roomCode.value = '';
    room.value = null;
    selectedBombs.value = [];
    isReady.value = false;
    winner.value = null;
    socketService.disconnect();
    socketService.connect();
    setupSocketListeners();
};

const setupSocketListeners = () => {
    socketService.onPlayerJoined((data) => {
        room.value = data.room;
    });

    socketService.onPlayerReady((data) => {
        room.value = data.room;
    });

    socketService.onGameStarted((data) => {
        room.value = data.room;
        gameState.value = 'playing';
    });

    socketService.onTurnStart((data) => {
        currentTurnPlayerId.value = data.playerId;
        currentTargetPlayerId.value = data.targetPlayerId;
        startCountdown(data.timeLimit);
    });

    socketService.onCardResult((data) => {
        if (countdownInterval) {
            clearInterval(countdownInterval);
        }

        // Only show the revealed card if this player was the one who picked it
        if (data.playerId === myPlayerId.value) {
            // Initialize if needed
            if (!flippedCards.value[data.targetPlayerId]) {
                flippedCards.value[data.targetPlayerId] = {};
            }
            if (!revealedCards.value[data.targetPlayerId]) {
                revealedCards.value[data.targetPlayerId] = {};
            }

            // Store the reveal info (only for cards I revealed)
            revealedCards.value[data.targetPlayerId][data.cardPosition] = { hasBomb: data.hasBomb };

            // Trigger flip animation
            flippedCards.value[data.targetPlayerId][data.cardPosition] = true;
        }

        const playerName = room.value?.players.find(p => p.id === data.playerId)?.name;
        const message = data.hasBomb
            ? `${playerName} terkena 💣 BOMB!`
            : `${playerName} Aman! 😜`;
        showResultToast(message);
    });

    socketService.onPlayerUpdateStatus((data) => {
        room.value = data.room;
    });

    socketService.onGameEnd((data) => {
        winner.value = data.winner;
        gameState.value = 'gameOver';
    });

    socketService.onTurnAutoChose((data) => {
        const message = `${data.playerId} timed out! Auto-selected card ${data.cardPosition + 1}`;
        showResultToast(message);
    });

    socketService.onPlayerLeft((data) => {
        room.value = data.room;
    });
};

onMounted(() => {
    socketService.connect();
    setupSocketListeners();

    // Fetch room list initially
    fetchRoomList();

    // Auto-refresh room list every 3 seconds when on home screen
    roomListInterval = window.setInterval(() => {
        if (gameState.value === 'home' && showRoomList.value) {
            fetchRoomList();
        }
    }, 3000);
});

onUnmounted(() => {
    if (countdownInterval) {
        clearInterval(countdownInterval);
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
