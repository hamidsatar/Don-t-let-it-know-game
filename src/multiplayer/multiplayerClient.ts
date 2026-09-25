import {
  ClientMessage,
  ServerMessage,
  PlayerProfile,
  MatchState,
  MatchMode,
  TournamentState,
  LeaderboardEntry,
} from '../types/multiplayer';
import { Direction } from '../types/game';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected';

type Listener<T> = (data: T) => void;

class MultiplayerClient {
  private ws: WebSocket | null = null;
  private status: ConnectionStatus = 'disconnected';
  private statusListeners = new Set<Listener<ConnectionStatus>>();
  private profile: PlayerProfile;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private pingInterval: NodeJS.Timeout | null = null;

  // Event handlers
  public onMatchFound?: (data: { matchState: MatchState; opponent: PlayerProfile }) => void;
  public onMatchCountdown?: (count: number) => void;
  public onMatchStart?: (matchState: MatchState) => void;
  public onOpponentProgress?: (data: { progressPercent: number; movesCount: number; currentPos: { x: number; y: number } }) => void;
  public onOpponentFinished?: (data: { movesCount: number; timeMs: number }) => void;
  public onMatchResult?: (data: {
    winnerId: string | 'draw';
    yourResult: 'win' | 'loss' | 'draw';
    ratingChange: number;
    matchState: MatchState;
    coinsChange?: number;
    newCoinBalance?: number;
  }) => void;
  public onOpponentDisconnected?: (gracePeriodSeconds: number) => void;
  public onOpponentReconnected?: () => void;
  public onRoomCreated?: (roomCode: string) => void;
  public onRoomError?: (message: string) => void;
  public onTournamentUpdate?: (tournament: TournamentState) => void;
  public onLeaderboardData?: (entries: LeaderboardEntry[]) => void;
  public onOnlineStats?: (stats: { onlinePlayers: number; activeMatches: number }) => void;
  public onMatchmakingStatus?: (status: 'searching' | 'matched', queueLength: number) => void;
  public onMatchmakingNoPlayer?: (timeoutMs: number) => void;
  public onUsernameCheckResult?: (data: { username: string; available: boolean; reason?: string }) => void;

  constructor() {
    this.profile = this.loadOrCreateProfile();
  }

  public getProfile(): PlayerProfile {
    return this.profile;
  }

  public updateProfile(updated: Partial<PlayerProfile>): PlayerProfile {
    this.profile = { ...this.profile, ...updated };
    this.saveProfile(this.profile);
    if (this.isConnected()) {
      this.send({ type: 'register', profile: this.profile });
    }
    return this.profile;
  }

  private loadOrCreateProfile(): PlayerProfile {
    try {
      const stored = localStorage.getItem('dlit_player_profile');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (!parsed.displayName) {
          parsed.displayName = parsed.username || 'Player';
        }
        return parsed;
      }
    } catch {
      // Ignore localStorage failure
    }

    const randomId = 'p-' + Math.random().toString(36).substring(2, 9);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newProfile: PlayerProfile = {
      id: randomId,
      username: `player_${randomNum}`,
      displayName: `Hamid Player`,
      avatar: '🦊',
      rating: 1000,
      wins: 0,
      losses: 0,
      tournamentsWon: 0,
      badges: ['NOVICE'],
    };
    this.saveProfile(newProfile);
    return newProfile;
  }

  private saveProfile(p: PlayerProfile) {
    try {
      localStorage.setItem('dlit_player_profile', JSON.stringify(p));
    } catch {
      // Ignore
    }
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public isConnected(): boolean {
    return this.status === 'connected' && this.ws?.readyState === WebSocket.OPEN;
  }

  public addStatusListener(cb: Listener<ConnectionStatus>): () => void {
    this.statusListeners.add(cb);
    cb(this.status);
    return () => this.statusListeners.delete(cb);
  }

  private setStatus(s: ConnectionStatus) {
    if (this.status !== s) {
      this.status = s;
      this.statusListeners.forEach((l) => l(s));
    }
  }

  public connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.setStatus('connecting');

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.setStatus('connected');
        this.reconnectAttempts = 0;
        this.send({ type: 'register', profile: this.profile });

        // Keepalive ping
        if (this.pingInterval) clearInterval(this.pingInterval);
        this.pingInterval = setInterval(() => {
          if (this.isConnected()) {
            this.send({ type: 'ping' });
          }
        }, 15000);
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as ServerMessage;
          this.handleServerMessage(msg);
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e);
        }
      };

      this.ws.onclose = () => {
        this.setStatus('disconnected');
        this.cleanup();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.setStatus('disconnected');
      };
    } catch (e) {
      this.setStatus('disconnected');
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 8000);
      this.reconnectTimer = setTimeout(() => {
        this.connect();
      }, delay);
    }
  }

  private cleanup() {
    if (this.pingInterval) clearInterval(this.pingInterval);
    this.pingInterval = null;
  }

  public send(msg: ClientMessage) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  private handleServerMessage(msg: ServerMessage) {
    switch (msg.type) {
      case 'registered':
        break;

      case 'matchmaking_status':
        this.onMatchmakingStatus?.(msg.status, msg.queueLength);
        break;

      case 'matchmaking_no_player':
        this.onMatchmakingNoPlayer?.(msg.timeoutMs);
        break;

      case 'match_found':
        this.onMatchFound?.({ matchState: msg.matchState, opponent: msg.opponent });
        break;

      case 'match_countdown':
        this.onMatchCountdown?.(msg.count);
        break;

      case 'match_start':
        this.onMatchStart?.(msg.matchState);
        break;

      case 'opponent_progress':
        this.onOpponentProgress?.(msg);
        break;

      case 'opponent_finished':
        this.onOpponentFinished?.(msg);
        break;

      case 'match_result': {
        // Update local profile rating & record
        if (msg.yourResult === 'win') {
          this.profile.wins += 1;
          this.profile.winStreak = (this.profile.winStreak || 0) + 1;
        } else if (msg.yourResult === 'loss') {
          this.profile.losses += 1;
          this.profile.winStreak = 0;
        }
        this.profile.rating += msg.ratingChange;
        if (msg.newCoinBalance !== undefined) {
          this.profile.coins = msg.newCoinBalance;
        }
        this.saveProfile(this.profile);
        this.onMatchResult?.(msg);
        break;
      }

      case 'opponent_disconnected':
        this.onOpponentDisconnected?.(msg.gracePeriodSeconds);
        break;

      case 'opponent_reconnected':
        this.onOpponentReconnected?.();
        break;

      case 'room_created':
        this.onRoomCreated?.(msg.roomCode);
        break;

      case 'room_error':
        this.onRoomError?.(msg.message);
        break;

      case 'tournament_update':
        this.onTournamentUpdate?.(msg.tournament);
        break;

      case 'leaderboard_data':
        this.onLeaderboardData?.(msg.entries);
        break;

      case 'online_stats':
        this.onOnlineStats?.(msg);
        break;

      case 'username_check_result':
        this.onUsernameCheckResult?.(msg);
        break;
    }
  }

  // Action methods
  public checkUsername(username: string) {
    this.send({ type: 'check_username', username });
  }

  public fillTournamentBots(tournamentId: string) {
    this.send({ type: 'fill_tournament_bots', tournamentId });
  }

  public findMatch(mode: MatchMode) {
    this.send({ type: 'find_match', mode });
  }

  public startBotMatch(
    mode: MatchMode = 'casual',
    botDifficulty: 'beginner' | 'normal' | 'advanced' | 'expert' = 'normal'
  ) {
    this.send({ type: 'start_bot_match', mode, botDifficulty });
  }

  public cancelFindMatch() {
    this.send({ type: 'cancel_find_match' });
  }

  public createRoom(mode: MatchMode) {
    this.send({ type: 'create_room', mode });
  }

  public joinRoom(roomCode: string) {
    this.send({ type: 'join_room', roomCode });
  }

  public sendMove(
    matchId: string,
    direction: Direction,
    currentPos: { x: number; y: number },
    movesCount: number,
    mistakesCount: number,
    progressPercent: number
  ) {
    this.send({
      type: 'player_move',
      matchId,
      direction,
      currentPos,
      movesCount,
      mistakesCount,
      progressPercent,
    });
  }

  public sendFinish(
    matchId: string,
    movesCount: number,
    timeMs: number,
    mistakesCount: number,
    path: { x: number; y: number }[]
  ) {
    this.send({
      type: 'player_finish',
      matchId,
      movesCount,
      timeMs,
      mistakesCount,
      path,
    });
  }

  public joinTournament(tournamentId: string) {
    this.send({ type: 'join_tournament', tournamentId });
  }

  public leaveTournament(tournamentId: string) {
    this.send({ type: 'leave_tournament', tournamentId });
  }

  public fetchLeaderboard(timeframe: 'global' | 'weekly' | 'monthly') {
    this.send({ type: 'get_leaderboard', timeframe });
  }
}

export const multiplayer = new MultiplayerClient();
