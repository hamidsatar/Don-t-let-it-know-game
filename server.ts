import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  ClientMessage,
  ServerMessage,
  PlayerProfile,
  MatchState,
  MatchMode,
  MultiplayerChallenge,
  TournamentState,
  TournamentMatch,
  LeaderboardEntry,
} from './src/types/multiplayer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

app.use(express.json());

// In-memory data store for real-time multiplayer
interface ClientConnection {
  ws: WebSocket;
  profile: PlayerProfile;
  currentMatchId: string | null;
  currentTournamentId: string | null;
  lastHeartbeat: number;
}

const clients = new Map<string, ClientConnection>(); // playerId -> Connection
const casualQueue: string[] = []; // playerIds
const rankedQueue: string[] = []; // playerIds
const activeMatches = new Map<string, MatchState>(); // matchId -> MatchState
const customRooms = new Map<string, { roomCode: string; hostId: string; mode: MatchMode }>(); // roomCode -> Room
const disconnectTimeouts = new Map<string, NodeJS.Timeout>(); // playerId -> Timeout

// Virtual Coin Balance store (Server-authoritative, virtual in-game coins only, no real-money)
const playerCoins = new Map<string, number>(); // playerId -> coins balance

// Registered Usernames (case-insensitive uniqueness check)
const registeredUsernames = new Map<string, string>(); // lowercase username -> playerId
const reservedUsernames = new Set([
  'admin', 'administrator', 'mod', 'moderator', 'bot', 'system', 'shadowbot', 'quickbot',
  'masterbot', 'shadow_bot', 'quick_bot', 'master_bot', 'guest', 'official', 'ai', 'support',
  'pixelpax', 'echomind', 'novagrid', 'cybermaster', 'root', 'help', 'dev'
]);

// Pre-seeded vibrant leaderboard
const leaderboardStore: LeaderboardEntry[] = [
  { rank: 1, id: 'ai-top-1', username: 'MindBender_99', avatar: '👑', rating: 1420, wins: 48, losses: 12, tournamentsWon: 5 },
  { rank: 2, id: 'ai-top-2', username: 'ShadowWalker', avatar: '⚡', rating: 1385, wins: 41, losses: 15, tournamentsWon: 3 },
  { rank: 3, id: 'ai-top-3', username: 'ZenTrickster', avatar: '🌸', rating: 1340, wins: 36, losses: 14, tournamentsWon: 2 },
  { rank: 4, id: 'ai-top-4', username: 'PixelFox', avatar: '🦊', rating: 1290, wins: 30, losses: 18, tournamentsWon: 2 },
  { rank: 5, id: 'ai-top-5', username: 'NovaRunner', avatar: '🔷', rating: 1245, wins: 28, losses: 20, tournamentsWon: 1 },
  { rank: 6, id: 'ai-top-6', username: 'CipherEcho', avatar: '🔮', rating: 1190, wins: 24, losses: 22, tournamentsWon: 1 },
  { rank: 7, id: 'ai-top-7', username: 'AuraShift', avatar: '🎭', rating: 1150, wins: 19, losses: 21, tournamentsWon: 0 },
  { rank: 8, id: 'ai-top-8', username: 'RhythmGhost', avatar: '👻', rating: 1110, wins: 16, losses: 24, tournamentsWon: 0 },
];

// Helper to broadcast stats
function broadcastOnlineStats() {
  const statsMsg: ServerMessage = {
    type: 'online_stats',
    onlinePlayers: clients.size,
    activeMatches: activeMatches.size,
  };
  const data = JSON.stringify(statsMsg);
  clients.forEach((c) => {
    if (c.ws.readyState === WebSocket.OPEN) {
      c.ws.send(data);
    }
  });
}

// Generate fair, symmetric, solvable multiplayer challenge
function createSymmetricChallenge(seed: number = Date.now()): MultiplayerChallenge {
  const width = 6;
  const height = 6;
  const start = { x: 1, y: 1 };
  const goal = { x: 4, y: 4 };

  // Symmetric obstacle layout
  const obstacles: { x: number; y: number }[] = [
    { x: 3, y: 1 },
    { x: 2, y: 4 },
    { x: 3, y: 3 },
  ];

  return {
    seed,
    width,
    height,
    creatureStart: start,
    goalPos: goal,
    obstacles,
    parMoves: 10,
    timeLimitSeconds: 60,
  };
}

// 8-Player Tournament Manager
let activeTournament: TournamentState = createNewTournament('DAILY BRAIN CLASH');

function createNewTournament(title: string): TournamentState {
  const tId = `tourney-${Date.now()}`;
  const round1: TournamentMatch[] = [
    { matchId: `${tId}-m1`, round: 1, player1: null, player2: null, winner: null, status: 'pending' },
    { matchId: `${tId}-m2`, round: 1, player1: null, player2: null, winner: null, status: 'pending' },
    { matchId: `${tId}-m3`, round: 1, player1: null, player2: null, winner: null, status: 'pending' },
    { matchId: `${tId}-m4`, round: 1, player1: null, player2: null, winner: null, status: 'pending' },
  ];
  const round2: TournamentMatch[] = [
    { matchId: `${tId}-m5`, round: 2, player1: null, player2: null, winner: null, status: 'pending' },
    { matchId: `${tId}-m6`, round: 2, player1: null, player2: null, winner: null, status: 'pending' },
  ];
  const round3: TournamentMatch[] = [
    { matchId: `${tId}-m7`, round: 3, player1: null, player2: null, winner: null, status: 'pending' },
  ];

  return {
    id: tId,
    title,
    status: 'upcoming',
    startTime: Date.now() + 180000, // Starts in 3 minutes
    registeredPlayers: [],
    bracket: { round1, round2, round3 },
    champion: null,
  };
}

// WebSocket connection handling
wss.on('connection', (ws) => {
  let registeredPlayerId: string | null = null;

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString()) as ClientMessage;

      switch (msg.type) {
        case 'ping': {
          ws.send(JSON.stringify({ type: 'pong' }));
          break;
        }

        case 'check_username': {
          const rawName = (msg.username || '').trim();
          const cleanName = rawName.startsWith('@') ? rawName.slice(1) : rawName;
          const lower = cleanName.toLowerCase();

          if (cleanName.length < 3) {
            ws.send(JSON.stringify({
              type: 'username_check_result',
              username: cleanName,
              available: false,
              reason: 'Username must be at least 3 characters.',
            }));
            break;
          }
          if (cleanName.length > 16) {
            ws.send(JSON.stringify({
              type: 'username_check_result',
              username: cleanName,
              available: false,
              reason: 'Username must be at most 16 characters.',
            }));
            break;
          }
          if (!/^[a-zA-Z0-9_]+$/.test(cleanName)) {
            ws.send(JSON.stringify({
              type: 'username_check_result',
              username: cleanName,
              available: false,
              reason: 'Username contains invalid characters (letters, numbers, underscore only).',
            }));
            break;
          }
          if (reservedUsernames.has(lower)) {
            ws.send(JSON.stringify({
              type: 'username_check_result',
              username: cleanName,
              available: false,
              reason: 'This username is reserved.',
            }));
            break;
          }
          const existingOwner = registeredUsernames.get(lower);
          if (existingOwner && existingOwner !== registeredPlayerId) {
            ws.send(JSON.stringify({
              type: 'username_check_result',
              username: cleanName,
              available: false,
              reason: 'Username already taken.',
            }));
            break;
          }
          ws.send(JSON.stringify({
            type: 'username_check_result',
            username: cleanName,
            available: true,
            reason: 'Username available.',
          }));
          break;
        }

        case 'register': {
          const profile = msg.profile;
          registeredPlayerId = profile.id;

          // Sync username to map
          if (profile.username) {
            const clean = profile.username.startsWith('@') ? profile.username.slice(1) : profile.username;
            registeredUsernames.set(clean.toLowerCase(), profile.id);
          }

          // Authoritative virtual coin balance initialization
          if (profile.coins !== undefined) {
            if (!playerCoins.has(profile.id)) {
              playerCoins.set(profile.id, profile.coins);
            }
          } else if (!playerCoins.has(profile.id)) {
            playerCoins.set(profile.id, 250);
          }

          // Check if reconnecting from a disconnect
          if (disconnectTimeouts.has(profile.id)) {
            clearTimeout(disconnectTimeouts.get(profile.id)!);
            disconnectTimeouts.delete(profile.id);
          }

          clients.set(profile.id, {
            ws,
            profile,
            currentMatchId: null,
            currentTournamentId: null,
            lastHeartbeat: Date.now(),
          });

          // Check if player was in an active match
          let reconnectedMatch: MatchState | null = null;
          for (const match of activeMatches.values()) {
            if (match.players[profile.id]) {
              match.players[profile.id].connected = true;
              reconnectedMatch = match;
              break;
            }
          }

          ws.send(
            JSON.stringify({
              type: 'registered',
              profile: {
                ...profile,
                coins: playerCoins.get(profile.id) ?? 250,
              },
              onlineCount: clients.size,
            })
          );

          if (reconnectedMatch) {
            const opponentId = Object.keys(reconnectedMatch.players).find((id) => id !== profile.id);
            if (opponentId) {
              const opp = clients.get(opponentId);
              if (opp && opp.ws.readyState === WebSocket.OPEN) {
                opp.ws.send(JSON.stringify({ type: 'opponent_reconnected' }));
              }
            }
          }

          broadcastOnlineStats();
          break;
        }

        case 'find_match': {
          if (!registeredPlayerId) return;

          // Virtual coin fee check:
          const fee = msg.mode === 'ranked' ? 100 : 50;
          const currentCoins = playerCoins.get(registeredPlayerId) ?? 250;
          if (currentCoins < fee) {
            ws.send(
              JSON.stringify({
                type: 'room_error',
                message: `Not enough coins! Virtual Entry Fee is 🪙 ${fee} coins. You have 🪙 ${currentCoins}. Earn coins in Campaign or Free Practice!`,
              })
            );
            return;
          }

          const queue = msg.mode === 'ranked' ? rankedQueue : casualQueue;

          // Avoid duplicate entry
          if (!queue.includes(registeredPlayerId)) {
            queue.push(registeredPlayerId);
          }

          ws.send(
            JSON.stringify({
              type: 'matchmaking_status',
              status: 'searching',
              queueLength: queue.length,
            })
          );

          // Check if we can pair 2 human players
          if (queue.length >= 2) {
            const p1Id = queue.shift()!;
            const p2Id = queue.shift()!;

            const c1 = clients.get(p1Id);
            const c2 = clients.get(p2Id);

            if (c1 && c2 && c1.ws.readyState === WebSocket.OPEN && c2.ws.readyState === WebSocket.OPEN) {
              startMatch(c1, c2, msg.mode);
            }
          } else {
            // 16-second human search timeout: Search real players first, NEVER silently replace with bot
            const searchPlayerId = registeredPlayerId;
            setTimeout(() => {
              const currentQueue = msg.mode === 'ranked' ? rankedQueue : casualQueue;
              const idx = currentQueue.indexOf(searchPlayerId);
              if (idx !== -1) {
                currentQueue.splice(idx, 1);
                const conn = clients.get(searchPlayerId);
                if (conn && conn.ws.readyState === WebSocket.OPEN) {
                  conn.ws.send(
                    JSON.stringify({
                      type: 'matchmaking_no_player',
                      timeoutMs: 16000,
                    })
                  );
                }
              }
            }, 16000);
          }
          break;
        }

        case 'start_bot_match': {
          if (!registeredPlayerId) return;
          const conn = clients.get(registeredPlayerId);
          if (!conn) return;

          // Virtual coin check for paid bot match
          const fee = msg.mode === 'ranked' ? 100 : 50;
          const curCoins = playerCoins.get(registeredPlayerId) ?? 250;
          if (curCoins < fee) {
            ws.send(
              JSON.stringify({
                type: 'room_error',
                message: `Not enough coins for Bot match! Entry Fee is 🪙 ${fee} coins. You have 🪙 ${curCoins}.`,
              })
            );
            return;
          }

          const difficulty = msg.botDifficulty || 'normal';
          const botNames = {
            beginner: 'Quick Bot',
            normal: 'Shadow Bot',
            advanced: 'Master Bot',
            expert: 'Cyber Bot',
          };
          const botAvatars = {
            beginner: '🤖',
            normal: '⚡',
            advanced: '🔮',
            expert: '👑',
          };

          // Bot MUST always be clearly identified: 🤖 BOT, never fake human
          const botProfile: PlayerProfile = {
            id: `bot-${Date.now()}`,
            username: `bot_${botNames[difficulty].toLowerCase().replace(' ', '_')}`,
            displayName: `🤖 BOT: ${botNames[difficulty]}`,
            avatar: botAvatars[difficulty],
            rating: difficulty === 'beginner' ? 850 : difficulty === 'normal' ? 1050 : difficulty === 'advanced' ? 1250 : 1450,
            wins: 14,
            losses: 8,
            tournamentsWon: difficulty === 'expert' ? 3 : 0,
            badges: ['BOT_OPPONENT'],
            isBot: true,
            botDifficulty: difficulty,
          };

          startBotMatch(conn, botProfile, msg.mode);
          break;
        }

        case 'cancel_find_match': {
          if (!registeredPlayerId) return;
          const cIdx = casualQueue.indexOf(registeredPlayerId);
          if (cIdx !== -1) casualQueue.splice(cIdx, 1);
          const rIdx = rankedQueue.indexOf(registeredPlayerId);
          if (rIdx !== -1) rankedQueue.splice(rIdx, 1);
          break;
        }

        case 'create_room': {
          if (!registeredPlayerId) return;
          const code = Math.random().toString(36).substring(2, 8).toUpperCase();
          customRooms.set(code, { roomCode: code, hostId: registeredPlayerId, mode: msg.mode });

          ws.send(JSON.stringify({ type: 'room_created', roomCode: code }));
          break;
        }

        case 'join_room': {
          if (!registeredPlayerId) return;
          const code = msg.roomCode.trim().toUpperCase();
          const room = customRooms.get(code);

          if (!room) {
            ws.send(JSON.stringify({ type: 'room_error', message: 'Room code not found.' }));
            return;
          }

          if (room.hostId === registeredPlayerId) {
            ws.send(JSON.stringify({ type: 'room_error', message: 'Cannot join your own room.' }));
            return;
          }

          const hostConn = clients.get(room.hostId);
          const guestConn = clients.get(registeredPlayerId);

          if (!hostConn || hostConn.ws.readyState !== WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'room_error', message: 'Host is no longer connected.' }));
            customRooms.delete(code);
            return;
          }

          customRooms.delete(code);
          startMatch(hostConn, guestConn!, room.mode);
          break;
        }

        case 'player_move': {
          if (!registeredPlayerId) return;
          const match = activeMatches.get(msg.matchId);
          if (!match || match.status !== 'in_progress') return;

          const pState = match.players[registeredPlayerId];
          if (!pState) return;

          pState.currentPos = msg.currentPos;
          pState.movesCount = msg.movesCount;
          pState.mistakesCount = msg.mistakesCount;
          pState.progressPercent = msg.progressPercent;

          // Relay to opponent
          const opponentId = Object.keys(match.players).find((id) => id !== registeredPlayerId);
          if (opponentId) {
            const oppConn = clients.get(opponentId);
            if (oppConn && oppConn.ws.readyState === WebSocket.OPEN) {
              oppConn.ws.send(
                JSON.stringify({
                  type: 'opponent_progress',
                  progressPercent: msg.progressPercent,
                  movesCount: msg.movesCount,
                  currentPos: msg.currentPos,
                })
              );
            }
          }
          break;
        }

        case 'player_finish': {
          if (!registeredPlayerId) return;
          const match = activeMatches.get(msg.matchId);
          if (!match || match.status !== 'in_progress') return;

          const pState = match.players[registeredPlayerId];
          if (!pState || pState.finished) return;

          // Anti-Cheat: Validate minimum elapsed time (> 2000ms)
          if (msg.timeMs < 2000) {
            console.warn(`[Anti-Cheat] Rejected completion from ${registeredPlayerId}: time too fast (${msg.timeMs}ms)`);
            return;
          }

          pState.finished = true;
          pState.finishTimeMs = msg.timeMs;
          pState.movesCount = msg.movesCount;
          pState.mistakesCount = msg.mistakesCount;
          pState.progressPercent = 100;

          // Score formula: 1000 - moves*25 - timeSeconds*10 - mistakes*50
          const timeSec = Math.floor(msg.timeMs / 1000);
          pState.score = Math.max(100, 1000 - msg.movesCount * 25 - timeSec * 10 - msg.mistakesCount * 50);

          // Inform opponent that player has finished
          const opponentId = Object.keys(match.players).find((id) => id !== registeredPlayerId);
          if (opponentId) {
            const oppConn = clients.get(opponentId);
            if (oppConn && oppConn.ws.readyState === WebSocket.OPEN) {
              oppConn.ws.send(
                JSON.stringify({
                  type: 'opponent_finished',
                  movesCount: msg.movesCount,
                  timeMs: msg.timeMs,
                })
              );
            }
          }

          // Check if both finished or resolve winner
          const allFinished = Object.values(match.players).every((p) => p.finished);
          if (allFinished) {
            finalizeMatch(match);
          } else {
            // Give remaining opponent 15 seconds to finish before timeout
            setTimeout(() => {
              if (activeMatches.has(match.matchId) && match.status === 'in_progress') {
                finalizeMatch(match);
              }
            }, 15000);
          }
          break;
        }

        case 'join_tournament': {
          if (!registeredPlayerId) return;
          const player = clients.get(registeredPlayerId)?.profile;
          if (!player) return;

          if (!activeTournament.registeredPlayers.some((p) => p.id === player.id)) {
            if (activeTournament.registeredPlayers.length < 8) {
              activeTournament.registeredPlayers.push(player);
            }
          }

          // Broadcast updated tournament state
          broadcastTournamentState();
          break;
        }

        case 'fill_tournament_bots': {
          if (!registeredPlayerId) return;
          if (activeTournament.status === 'upcoming' || activeTournament.status === 'registering') {
            startTournamentBracket(activeTournament);
          }
          break;
        }

        case 'leave_tournament': {
          if (!registeredPlayerId) return;
          activeTournament.registeredPlayers = activeTournament.registeredPlayers.filter(
            (p) => p.id !== registeredPlayerId
          );
          broadcastTournamentState();
          break;
        }

        case 'get_leaderboard': {
          ws.send(
            JSON.stringify({
              type: 'leaderboard_data',
              timeframe: msg.timeframe,
              entries: leaderboardStore,
            })
          );
          break;
        }
      }
    } catch (err) {
      console.error('WebSocket message parsing error:', err);
    }
  });

  ws.on('close', () => {
    if (!registeredPlayerId) return;
    const pId = registeredPlayerId;

    // Remove from queues
    const cIdx = casualQueue.indexOf(pId);
    if (cIdx !== -1) casualQueue.splice(cIdx, 1);
    const rIdx = rankedQueue.indexOf(pId);
    if (rIdx !== -1) rankedQueue.splice(rIdx, 1);

    // Handle ongoing match disconnect grace period
    const conn = clients.get(pId);
    if (conn && conn.currentMatchId) {
      const match = activeMatches.get(conn.currentMatchId);
      if (match && match.status === 'in_progress') {
        match.players[pId].connected = false;

        const opponentId = Object.keys(match.players).find((id) => id !== pId);
        if (opponentId) {
          const oppConn = clients.get(opponentId);
          if (oppConn && oppConn.ws.readyState === WebSocket.OPEN) {
            oppConn.ws.send(JSON.stringify({ type: 'opponent_disconnected', gracePeriodSeconds: 15 }));
          }
        }

        // Set grace period timeout (15s)
        const timeout = setTimeout(() => {
          if (activeMatches.has(match.matchId) && match.status === 'in_progress') {
            // Forfeit match
            if (opponentId) {
              match.winnerId = opponentId;
              finalizeMatch(match);
            }
          }
          disconnectTimeouts.delete(pId);
        }, 15000);

        disconnectTimeouts.set(pId, timeout);
      }
    }

    clients.delete(pId);
    broadcastOnlineStats();
  });
});

// Start match helper
function startMatch(c1: ClientConnection, c2: ClientConnection, mode: MatchMode) {
  const matchId = `match-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const challenge = createSymmetricChallenge();

  const entryFee = mode === 'ranked' ? 100 : 50;
  const winnerReward = mode === 'ranked' ? 200 : 100;

  // Deduct entry fee on match begin
  playerCoins.set(c1.profile.id, Math.max(0, (playerCoins.get(c1.profile.id) || 250) - entryFee));
  playerCoins.set(c2.profile.id, Math.max(0, (playerCoins.get(c2.profile.id) || 250) - entryFee));

  const matchState: MatchState = {
    matchId,
    mode,
    challenge,
    status: 'countdown',
    countdown: 3,
    entryFee,
    winnerReward,
    players: {
      [c1.profile.id]: {
        profile: { ...c1.profile, coins: playerCoins.get(c1.profile.id) },
        currentPos: challenge.creatureStart,
        progressPercent: 0,
        movesCount: 0,
        mistakesCount: 0,
        finished: false,
        score: 0,
        connected: true,
      },
      [c2.profile.id]: {
        profile: { ...c2.profile, coins: playerCoins.get(c2.profile.id) },
        currentPos: challenge.creatureStart,
        progressPercent: 0,
        movesCount: 0,
        mistakesCount: 0,
        finished: false,
        score: 0,
        connected: true,
      },
    },
  };

  activeMatches.set(matchId, matchState);
  c1.currentMatchId = matchId;
  c2.currentMatchId = matchId;

  // Send match_found
  if (c1.ws.readyState === WebSocket.OPEN) {
    c1.ws.send(JSON.stringify({ type: 'match_found', matchState, opponent: c2.profile }));
  }
  if (c2.ws.readyState === WebSocket.OPEN) {
    c2.ws.send(JSON.stringify({ type: 'match_found', matchState, opponent: c1.profile }));
  }

  // 3, 2, 1 Countdown
  let currentCount = 3;
  const timer = setInterval(() => {
    currentCount--;
    if (c1.ws.readyState === WebSocket.OPEN) {
      c1.ws.send(JSON.stringify({ type: 'match_countdown', count: currentCount }));
    }
    if (c2.ws.readyState === WebSocket.OPEN) {
      c2.ws.send(JSON.stringify({ type: 'match_countdown', count: currentCount }));
    }

    if (currentCount <= 0) {
      clearInterval(timer);
      matchState.status = 'in_progress';
      matchState.startTime = Date.now();

      if (c1.ws.readyState === WebSocket.OPEN) {
        c1.ws.send(JSON.stringify({ type: 'match_start', matchState }));
      }
      if (c2.ws.readyState === WebSocket.OPEN) {
        c2.ws.send(JSON.stringify({ type: 'match_start', matchState }));
      }
    }
  }, 1000);

  broadcastOnlineStats();
}

// Start match against bot
function startBotMatch(client: ClientConnection, bot: PlayerProfile, mode: MatchMode) {
  const matchId = `match-bot-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const challenge = createSymmetricChallenge();

  const entryFee = mode === 'ranked' ? 100 : 50;
  const winnerReward = mode === 'ranked' ? 200 : 100;

  // Deduct virtual coin entry fee
  playerCoins.set(client.profile.id, Math.max(0, (playerCoins.get(client.profile.id) || 250) - entryFee));

  const matchState: MatchState = {
    matchId,
    mode,
    challenge,
    status: 'countdown',
    countdown: 3,
    entryFee,
    winnerReward,
    players: {
      [client.profile.id]: {
        profile: { ...client.profile, coins: playerCoins.get(client.profile.id) },
        currentPos: challenge.creatureStart,
        progressPercent: 0,
        movesCount: 0,
        mistakesCount: 0,
        finished: false,
        score: 0,
        connected: true,
      },
      [bot.id]: {
        profile: bot,
        currentPos: challenge.creatureStart,
        progressPercent: 0,
        movesCount: 0,
        mistakesCount: 0,
        finished: false,
        score: 0,
        connected: true,
      },
    },
  };

  activeMatches.set(matchId, matchState);
  client.currentMatchId = matchId;

  if (client.ws.readyState === WebSocket.OPEN) {
    client.ws.send(JSON.stringify({ type: 'match_found', matchState, opponent: bot }));
  }

  let currentCount = 3;
  const timer = setInterval(() => {
    currentCount--;
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify({ type: 'match_countdown', count: currentCount }));
    }

    if (currentCount <= 0) {
      clearInterval(timer);
      matchState.status = 'in_progress';
      matchState.startTime = Date.now();

      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify({ type: 'match_start', matchState }));
      }

      simulateBotOpponent(matchState, client, bot);
    }
  }, 1000);

  broadcastOnlineStats();
}

function simulateBotOpponent(matchState: MatchState, client: ClientConnection, bot: PlayerProfile) {
  const diff = bot.botDifficulty || 'normal';
  const speedMs = diff === 'beginner' ? 700 : diff === 'normal' ? 520 : diff === 'advanced' ? 400 : 320;
  const mistakeProb = diff === 'beginner' ? 0.25 : diff === 'normal' ? 0.15 : diff === 'advanced' ? 0.08 : 0.03;

  let progress = 0;
  let moves = 0;
  let mistakes = 0;
  const startTime = Date.now();

  const botInterval = setInterval(() => {
    if (!activeMatches.has(matchState.matchId) || matchState.status !== 'in_progress') {
      clearInterval(botInterval);
      return;
    }

    moves++;
    // Human-like mistake chance
    if (Math.random() < mistakeProb) {
      mistakes++;
      // Progress stalls or slight delay
    } else {
      progress = Math.min(100, progress + Math.floor(Math.random() * 8) + 8);
    }

    const botState = matchState.players[bot.id];
    if (botState) {
      botState.movesCount = moves;
      botState.mistakesCount = mistakes;
      botState.progressPercent = progress;
    }

    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(
        JSON.stringify({
          type: 'opponent_progress',
          progressPercent: progress,
          movesCount: moves,
          currentPos: matchState.challenge.goalPos,
        })
      );
    }

    if (progress >= 100) {
      clearInterval(botInterval);
      if (botState) {
        botState.finished = true;
        botState.finishTimeMs = Date.now() - startTime;
        botState.score = Math.max(100, 1000 - moves * 25 - Math.floor((botState.finishTimeMs || 0) / 1000) * 10 - mistakes * 50);
      }

      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(
          JSON.stringify({
            type: 'opponent_finished',
            movesCount: moves,
            timeMs: Date.now() - startTime,
          })
        );
      }

      // If user hasn't finished yet, give 10 seconds before resolving
      setTimeout(() => {
        if (activeMatches.has(matchState.matchId) && matchState.status === 'in_progress') {
          finalizeMatch(matchState);
        }
      }, 10000);
    }
  }, speedMs);
}

// Finalize match & update ratings
function finalizeMatch(match: MatchState) {
  if (match.status === 'completed') return;
  match.status = 'completed';

  const playerIds = Object.keys(match.players);
  if (playerIds.length < 2) return;

  const [p1Id, p2Id] = playerIds;
  const p1 = match.players[p1Id];
  const p2 = match.players[p2Id];

  // Winner determination
  let winnerId = match.winnerId;
  if (!winnerId) {
    if (p1.finished && !p2.finished) winnerId = p1Id;
    else if (!p1.finished && p2.finished) winnerId = p2Id;
    else if (p1.finished && p2.finished) {
      if (p1.score > p2.score) winnerId = p1Id;
      else if (p2.score > p1.score) winnerId = p2Id;
      else winnerId = (p1.finishTimeMs || 99999) <= (p2.finishTimeMs || 99999) ? p1Id : p2Id;
    } else {
      winnerId = 'draw';
    }
  }

  match.winnerId = winnerId;

  // Rating changes for ranked matches
  const ratingChanges: { [playerId: string]: number } = { [p1Id]: 0, [p2Id]: 0 };
  if (match.mode === 'ranked') {
    if (winnerId === p1Id) {
      ratingChanges[p1Id] = 18;
      ratingChanges[p2Id] = -12;
      p1.profile.rating += 18;
      p1.profile.wins += 1;
      p2.profile.rating = Math.max(800, p2.profile.rating - 12);
      p2.profile.losses += 1;
    } else if (winnerId === p2Id) {
      ratingChanges[p2Id] = 18;
      ratingChanges[p1Id] = -12;
      p2.profile.rating += 18;
      p2.profile.wins += 1;
      p1.profile.rating = Math.max(800, p1.profile.rating - 12);
      p1.profile.losses += 1;
    }
    match.ratingChanges = ratingChanges;
    updateLeaderboard(p1.profile);
    updateLeaderboard(p2.profile);
  }

  // Virtual Coin Authoritative Settlement
  const entryFee = match.entryFee || (match.mode === 'ranked' ? 100 : 50);
  const winnerReward = match.winnerReward || (match.mode === 'ranked' ? 200 : 100);

  const coinsChanges: { [playerId: string]: number } = {};
  if (winnerId === p1Id) {
    playerCoins.set(p1Id, (playerCoins.get(p1Id) || 0) + winnerReward);
    coinsChanges[p1Id] = winnerReward - entryFee;
    coinsChanges[p2Id] = -entryFee;
  } else if (winnerId === p2Id) {
    playerCoins.set(p2Id, (playerCoins.get(p2Id) || 0) + winnerReward);
    coinsChanges[p2Id] = winnerReward - entryFee;
    coinsChanges[p1Id] = -entryFee;
  } else {
    // Draw: refund entry fee to both
    playerCoins.set(p1Id, (playerCoins.get(p1Id) || 0) + entryFee);
    playerCoins.set(p2Id, (playerCoins.get(p2Id) || 0) + entryFee);
    coinsChanges[p1Id] = 0;
    coinsChanges[p2Id] = 0;
  }

  // Send match_result to both
  const c1 = clients.get(p1Id);
  const c2 = clients.get(p2Id);

  if (c1 && c1.ws.readyState === WebSocket.OPEN) {
    c1.ws.send(
      JSON.stringify({
        type: 'match_result',
        winnerId,
        yourResult: winnerId === p1Id ? 'win' : winnerId === 'draw' ? 'draw' : 'loss',
        ratingChange: ratingChanges[p1Id] || 0,
        coinsChange: coinsChanges[p1Id] || 0,
        newCoinBalance: playerCoins.get(p1Id) ?? 250,
        matchState: match,
      })
    );
    c1.currentMatchId = null;
  }

  if (c2 && c2.ws.readyState === WebSocket.OPEN) {
    c2.ws.send(
      JSON.stringify({
        type: 'match_result',
        winnerId,
        yourResult: winnerId === p2Id ? 'win' : winnerId === 'draw' ? 'draw' : 'loss',
        ratingChange: ratingChanges[p2Id] || 0,
        coinsChange: coinsChanges[p2Id] || 0,
        newCoinBalance: playerCoins.get(p2Id) ?? 250,
        matchState: match,
      })
    );
    c2.currentMatchId = null;
  }

  activeMatches.delete(match.matchId);
  broadcastOnlineStats();
}

function updateLeaderboard(profile: PlayerProfile) {
  const existing = leaderboardStore.find((e) => e.id === profile.id);
  if (existing) {
    existing.rating = profile.rating;
    existing.wins = profile.wins;
    existing.losses = profile.losses;
    existing.tournamentsWon = profile.tournamentsWon;
  } else {
    leaderboardStore.push({
      rank: 99,
      id: profile.id,
      username: profile.username,
      avatar: profile.avatar,
      rating: profile.rating,
      wins: profile.wins,
      losses: profile.losses,
      tournamentsWon: profile.tournamentsWon,
    });
  }

  leaderboardStore.sort((a, b) => b.rating - a.rating);
  leaderboardStore.forEach((e, idx) => (e.rank = idx + 1));
}

function broadcastTournamentState() {
  const msg = JSON.stringify({ type: 'tournament_update', tournament: activeTournament });
  clients.forEach((c) => {
    if (c.ws.readyState === WebSocket.OPEN) {
      c.ws.send(msg);
    }
  });
}

function startTournamentBracket(tourney: TournamentState) {
  tourney.status = 'live';

  // Seed 8 players into round 1 matches
  const pList = [...tourney.registeredPlayers];
  while (pList.length < 8) {
    // Fill remaining slots with tournament contender bots (clearly labeled 🤖 BOT)
    const idx = pList.length + 1;
    const botNames = ['Shadow Bot', 'Quick Bot', 'Master Bot', 'Nova Bot', 'Echo Bot', 'Vortex Bot', 'Cyber Bot'];
    const chosenName = botNames[(idx - 1) % botNames.length];
    pList.push({
      id: `bot-tourney-${idx}`,
      username: `bot_${chosenName.toLowerCase().replace(' ', '_')}`,
      displayName: `🤖 BOT: ${chosenName}`,
      avatar: ['🤖', '⚡', '🌸', '🔷', '🔮', '👑'][idx % 6],
      rating: 1050 + idx * 30,
      wins: 10 + idx,
      losses: 8,
      tournamentsWon: 0,
      badges: ['TOURNAMENT_BOT'],
      isBot: true,
      botDifficulty: 'normal',
    });
  }

  // Populate Round 1
  tourney.bracket.round1[0].player1 = pList[0];
  tourney.bracket.round1[0].player2 = pList[1];

  tourney.bracket.round1[1].player1 = pList[2];
  tourney.bracket.round1[1].player2 = pList[3];

  tourney.bracket.round1[2].player1 = pList[4];
  tourney.bracket.round1[2].player2 = pList[5];

  tourney.bracket.round1[3].player1 = pList[6];
  tourney.bracket.round1[3].player2 = pList[7];

  broadcastTournamentState();
}

// Global Tournament countdown timer (rotates every 4 minutes)
setInterval(() => {
  if (activeTournament.status === 'upcoming') {
    const remaining = activeTournament.startTime - Date.now();
    if (remaining <= 0) {
      startTournamentBracket(activeTournament);
    }
  } else if (activeTournament.status === 'completed') {
    activeTournament = createNewTournament('DAILY SPEED TRIALS');
    broadcastTournamentState();
  }
}, 5000);

// API endpoint for health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    online: clients.size,
    matches: activeMatches.size,
    tournaments: 1,
  });
});

// In development, mount Vite middleware Mode
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  // In production, serve built static assets from dist
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Don't Let It Know - Server listening on port ${PORT}`);
});
