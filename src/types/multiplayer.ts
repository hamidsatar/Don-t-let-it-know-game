import { Direction } from './game';

export interface PlayerProfile {
  id: string;
  username: string; // Unique handle e.g. @hamid_786
  displayName?: string; // Display name e.g. Hamid Khan
  avatar: string; // Emoji avatar icon
  rating: number; // Starts at 1000
  wins: number;
  losses: number;
  tournamentsWon: number;
  badges: string[];
  isBot?: boolean;
  botDifficulty?: 'beginner' | 'normal' | 'advanced' | 'expert';
  coins?: number;
  winStreak?: number;
}

export interface MultiplayerChallenge {
  seed: number;
  width: number;
  height: number;
  creatureStart: { x: number; y: number };
  goalPos: { x: number; y: number };
  obstacles: { x: number; y: number }[];
  parMoves: number;
  timeLimitSeconds: number;
}

export type MatchMode = 'casual' | 'ranked';

export interface MatchPlayerState {
  profile: PlayerProfile;
  currentPos: { x: number; y: number };
  progressPercent: number; // 0 to 100%
  movesCount: number;
  mistakesCount: number;
  finished: boolean;
  finishTimeMs?: number;
  score: number;
  connected: boolean;
}

export interface MatchState {
  matchId: string;
  mode: MatchMode;
  challenge: MultiplayerChallenge;
  players: { [playerId: string]: MatchPlayerState };
  status: 'waiting' | 'countdown' | 'in_progress' | 'completed' | 'abandoned';
  countdown: number;
  startTime?: number;
  winnerId?: string | 'draw';
  ratingChanges?: { [playerId: string]: number };
  entryFee?: number;
  winnerReward?: number;
}

// 8-Player Tournament Bracket Models
export interface TournamentMatch {
  matchId: string;
  round: 1 | 2 | 3; // 1: Quarterfinals (4 matches), 2: Semifinals (2 matches), 3: Finals (1 match)
  player1: PlayerProfile | null;
  player2: PlayerProfile | null;
  winner: PlayerProfile | null;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface TournamentState {
  id: string;
  title: string;
  status: 'upcoming' | 'registering' | 'live' | 'completed';
  startTime: number;
  registeredPlayers: PlayerProfile[];
  bracket: {
    round1: TournamentMatch[]; // 4 matches
    round2: TournamentMatch[]; // 2 matches
    round3: TournamentMatch[]; // 1 final match
  };
  champion: PlayerProfile | null;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  username: string;
  avatar: string;
  rating: number;
  wins: number;
  losses: number;
  tournamentsWon: number;
}

// Network messages: Client -> Server
export type ClientMessage =
  | { type: 'register'; profile: PlayerProfile }
  | { type: 'check_username'; username: string }
  | { type: 'find_match'; mode: MatchMode }
  | { type: 'start_bot_match'; mode: MatchMode; botDifficulty?: 'beginner' | 'normal' | 'advanced' | 'expert' }
  | { type: 'cancel_find_match' }
  | { type: 'create_room'; mode: MatchMode }
  | { type: 'join_room'; roomCode: string }
  | {
      type: 'player_move';
      matchId: string;
      direction: Direction;
      currentPos: { x: number; y: number };
      movesCount: number;
      mistakesCount: number;
      progressPercent: number;
    }
  | {
      type: 'player_finish';
      matchId: string;
      movesCount: number;
      timeMs: number;
      mistakesCount: number;
      path: { x: number; y: number }[];
    }
  | { type: 'join_tournament'; tournamentId: string }
  | { type: 'fill_tournament_bots'; tournamentId: string }
  | { type: 'leave_tournament'; tournamentId: string }
  | { type: 'get_leaderboard'; timeframe: 'global' | 'weekly' | 'monthly' }
  | { type: 'ping' };

// Network messages: Server -> Client
export type ServerMessage =
  | { type: 'registered'; profile: PlayerProfile; onlineCount: number }
  | { type: 'username_check_result'; username: string; available: boolean; reason?: string }
  | { type: 'matchmaking_status'; status: 'searching' | 'matched'; queueLength: number }
  | { type: 'matchmaking_no_player'; timeoutMs: number }
  | { type: 'match_found'; matchState: MatchState; opponent: PlayerProfile }
  | { type: 'match_countdown'; count: number }
  | { type: 'match_start'; matchState: MatchState }
  | {
      type: 'opponent_progress';
      progressPercent: number;
      movesCount: number;
      currentPos: { x: number; y: number };
    }
  | { type: 'opponent_finished'; movesCount: number; timeMs: number }
  | {
      type: 'match_result';
      winnerId: string | 'draw';
      yourResult: 'win' | 'loss' | 'draw';
      ratingChange: number;
      coinsChange?: number;
      newCoinBalance?: number;
      matchState: MatchState;
    }
  | { type: 'opponent_disconnected'; gracePeriodSeconds: number }
  | { type: 'opponent_reconnected' }
  | { type: 'room_created'; roomCode: string }
  | { type: 'room_error'; message: string }
  | { type: 'tournament_list'; tournaments: TournamentState[] }
  | { type: 'tournament_update'; tournament: TournamentState }
  | { type: 'tournament_match_ready'; tournamentId: string; matchId: string; opponent: PlayerProfile }
  | { type: 'leaderboard_data'; timeframe: 'global' | 'weekly' | 'monthly'; entries: LeaderboardEntry[] }
  | { type: 'online_stats'; onlinePlayers: number; activeMatches: number }
  | { type: 'pong' };
