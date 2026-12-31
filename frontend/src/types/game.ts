export type ScoringRule = 'highest_wins' | 'lowest_wins';

export type GameStatus = 'waiting' | 'in_progress' | 'completed';

export type ScoreEntryMode = 'host' | 'player';

export interface Player {
  id: string;
  name: string;
  avatarSeed?: string;
  connected: boolean;
  joinedAt: string;
  joined_at_round?: number;
}

export interface RoundScore {
  playerId: string;
  score: number;
}

export interface Round {
  roundNumber: number;
  round_number?: number;
  scores: Record<string, number>; // playerId -> score
  timestamp: string;
  note?: string;
  duration_seconds?: number | null;
}

export interface PenaltyConfig {
  proposed_penalty: number | null;
  proposed_multiplier: number | null;
  is_proposed: boolean;
  votes: Record<string, boolean>;
  penalty_votes: Record<string, boolean>;
  multiplier_votes: Record<string, boolean>;
  locked: boolean;
}

export interface PlayerSubmission {
  raw_score: number;
  penalty_applied: number;
  final_score: number;
  status: 'pending' | 'approved' | 'declined' | 'revoked' | 'timed_out';
  host_entered?: boolean;
  submitted_at?: string;
}

export interface ActiveRoundEntry {
  round_number: number;
  started_at: string;
  expires_at: string;
  submissions: Record<string, PlayerSubmission>;
  host_challenges?: string[];
}

export interface HostChallenge {
  id: string;
  type: 'live_round' | 'history_round';
  round_number: number;
  host_score: number;
  proposed_score?: number;
  challenger_name?: string;
  challengers: string[];
  votes: Record<string, 'host' | 'challengers'>;
  status: 'awaiting_room_vote';
  created_at: string;
}

export interface EditDispute {
  id: string;
  round_number: number;
  target_player_id: string;
  target_player_name: string;
  old_score: number;
  new_score: number;
  status:
    | 'awaiting_player'
    | 'declined_by_player'
    | 'awaiting_room_vote'
    | 'awaiting_audience_tiebreak'
    | 'coin_toss_ready'
    | 'coin_tossing';
  votes: Record<string, 'host' | 'player'>;
  audience_votes?: Record<string, 'host' | 'player'>;
  coin_result?: 'host' | 'player' | null;
  coin_started_at?: string | null;
  created_at: string;
}

export interface GameState {
  id: string; // 6-character code e.g. A7K9D2
  name: string;
  hostId: string;
  host_id?: string;
  scoringRule: ScoringRule;
  scoring_rule?: ScoringRule;
  score_entry_mode?: ScoreEntryMode;
  round_time_limit?: number;
  penalty_voting_open?: boolean;
  room_theme?: 'none' | 'birthday' | 'party';
  status: GameStatus;
  createdAt: string;
  started_at?: string | null;
  current_round_started_at?: string | null;
  is_paused?: boolean;
  paused_at?: string | null;
  total_paused_seconds?: number;
  round_paused_seconds?: number;
  completedAt?: string;
  completed_at?: string | null;
  admission_locked?: boolean;
  allow_players?: boolean;
  allow_viewers?: boolean;
  spectators?: string[];
  spectator_count?: number;
  players: Player[];
  rounds: Round[];
  penalty_config?: PenaltyConfig;
  active_round_entry?: ActiveRoundEntry | null;
  pending_edit_dispute?: EditDispute | null;
  pending_host_challenge?: HostChallenge | null;
}

export interface PlayerRanking {
  player: Player;
  totalScore: number;
  rank: number;
  roundScores: number[];
}
