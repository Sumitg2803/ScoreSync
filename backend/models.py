from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Literal, Any
from datetime import datetime

ScoringRule = Literal["highest_wins", "lowest_wins"]
GameStatus = Literal["waiting", "in_progress", "completed"]
ScoreEntryMode = Literal["host", "player"]

class PlayerModel(BaseModel):
    id: str
    name: str
    connected: bool = True
    joined_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    joined_at_round: int = 1  # tracks which round the player joined in
    device_token: Optional[str] = None  # Persistent device lock token
    cheated_count: int = 0  # Hidden backend anti-cheat counter

class RoundModel(BaseModel):
    round_number: int
    scores: Dict[str, float]  # player_id -> score
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    note: Optional[str] = None
    duration_seconds: Optional[int] = None

class AuditEditModel(BaseModel):
    round_number: int
    edited_by: str
    edited_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    old_scores: Dict[str, float]
    new_scores: Dict[str, float]

class PenaltyConfigModel(BaseModel):
    proposed_penalty: Optional[float] = None
    proposed_multiplier: Optional[float] = None  # 1 (no increase), 2, 3, 4, or custom
    is_proposed: bool = False
    votes: Dict[str, bool] = {}  # single combined vote: player_id -> agree (True/False)
    penalty_votes: Dict[str, bool] = {}
    multiplier_votes: Dict[str, bool] = {}
    locked: bool = False

class GameModel(BaseModel):
    id: str  # 6-character code (e.g. A7K9D2)
    name: str
    host_id: str
    host_token: str  # secure token for host authentication
    scoring_rule: ScoringRule = "highest_wins"
    score_entry_mode: ScoreEntryMode = "host"
    round_time_limit: int = 60  # seconds for player score entry
    penalty_voting_open: bool = False
    is_test: bool = False
    room_theme: Literal["none", "birthday", "party"] = "none"
    status: GameStatus = "waiting"
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    started_at: Optional[str] = None  # UTC ISO timestamp when game actually started
    current_round_started_at: Optional[str] = None  # UTC ISO timestamp when current round started
    is_paused: bool = False
    paused_at: Optional[str] = None
    total_paused_seconds: int = 0
    round_paused_seconds: int = 0
    completed_at: Optional[str] = None
    last_activity_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    admission_locked: bool = False  # True when host is actively adding or editing round scores
    allow_players: bool = True  # True if new players can join
    allow_viewers: bool = True  # True if audience/spectators can join
    players: List[PlayerModel] = []
    rounds: List[RoundModel] = []
    audit_history: List[AuditEditModel] = []
    spectators: List[str] = []  # List of spectator device tokens
    penalty_config: PenaltyConfigModel = Field(default_factory=PenaltyConfigModel)
    active_round_entry: Optional[Dict[str, Any]] = None
    pending_edit_dispute: Optional[Dict[str, Any]] = None
    pending_host_challenge: Optional[Dict[str, Any]] = None

# Request & Response Schemas
class CreateGameRequest(BaseModel):
    name: str
    scoring_rule: ScoringRule = "highest_wins"
    score_entry_mode: ScoreEntryMode = "host"
    host_name: Optional[str] = "Host"
    round_time_limit: int = 60

class UpdateAccessSettingsRequest(BaseModel):
    allow_players: bool
    allow_viewers: bool

class UpdateRoomThemeRequest(BaseModel):
    room_theme: Literal["none", "birthday", "party"]

class FestiveThemeRequest(BaseModel):
    theme_id: str
    custom_message: Optional[str] = None

class UpdateRoundTimerRequest(BaseModel):
    round_time_limit: int

class ProposePenaltyRequest(BaseModel):
    proposed_penalty: float
    proposed_multiplier: float

class VotePenaltyRequest(BaseModel):
    agree: bool
    vote_type: Optional[Literal["penalty", "multiplier"]] = None
    device_token: Optional[str] = None
    player_id: Optional[str] = None

class SubmitPlayerScoreRequest(BaseModel):
    score: float
    device_token: Optional[str] = None
    player_id: Optional[str] = None

class RevokePlayerScoreRequest(BaseModel):
    device_token: Optional[str] = None
    player_id: Optional[str] = None

class ReviewPlayerScoreRequest(BaseModel):
    player_id: str
    decision: Literal["approve", "decline"]

class NudgePlayerRequest(BaseModel):
    player_id: str

class ChallengeHostRequest(BaseModel):
    device_token: Optional[str] = None
    player_id: Optional[str] = None

class ChallengeHostHistoryRequest(BaseModel):
    proposed_score: float
    device_token: Optional[str] = None
    player_id: Optional[str] = None

class HostChallengeVoteRequest(BaseModel):
    support: Literal["host", "challengers"]
    device_token: Optional[str] = None
    player_id: Optional[str] = None

class HostFillTimeoutRequest(BaseModel):
    player_id: str
    score: float
    apply_penalty: bool = False

class EditDisputeRespondRequest(BaseModel):
    decision: Literal["approve", "decline"]
    device_token: Optional[str] = None
    player_id: Optional[str] = None

class EditDisputeVoteRequest(BaseModel):
    support: Literal["host", "player"]
    device_token: Optional[str] = None
    player_id: Optional[str] = None

class AudienceTiebreakVoteRequest(BaseModel):
    support: Literal["host", "player"]
    device_token: Optional[str] = None

class JoinGameRequest(BaseModel):
    player_name: str
    device_token: Optional[str] = None

class JoinSpectatorRequest(BaseModel):
    device_token: Optional[str] = None

class AddRoundRequest(BaseModel):
    scores: Dict[str, float]
    note: Optional[str] = None

class EditRoundRequest(BaseModel):
    scores: Dict[str, float]
    note: Optional[str] = None

# Admin & Feedback Models
class FeedbackModel(BaseModel):
    id: str
    rating: int = 5
    category: str = "general"  # "bug", "suggestion", "general"
    message: str
    player_name: Optional[str] = "Anonymous"
    email: Optional[str] = None
    phone: Optional[str] = None
    game_id: Optional[str] = None
    status: str = "new"  # "new", "reviewed", "resolved"
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    user_agent: Optional[str] = None

class CreateFeedbackRequest(BaseModel):
    rating: int = 5
    category: str = "general"
    message: str
    player_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    game_id: Optional[str] = None

class UpdateFeedbackStatusRequest(BaseModel):
    status: str  # "new", "reviewed", "resolved"

class MaintenanceConfigModel(BaseModel):
    is_active: bool = False
    disable_games: bool = False
    disable_feedback: bool = False
    master_shutdown: bool = False
    message: str = "ScoreSync is currently undergoing scheduled maintenance. Please check back shortly!"
    scheduled_message: str = "ScoreSync has upcoming scheduled maintenance. Please plan ahead!"
    scheduled_start: Optional[str] = None
    scheduled_end: Optional[str] = None
    updated_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class UpdateMaintenanceRequest(BaseModel):
    is_active: bool = False
    disable_games: bool = False
    disable_feedback: bool = False
    master_shutdown: bool = False
    message: Optional[str] = None
    scheduled_message: Optional[str] = None
    scheduled_start: Optional[str] = None
    scheduled_end: Optional[str] = None

class PurgeStorageRequest(BaseModel):
    purge_type: str  # "stale_games" | "completed_older_than_days" | "custom_duration" | "delete_all"
    days: Optional[int] = 30
    start_date: Optional[str] = None
    end_date: Optional[str] = None

class BroadcastAlertRequest(BaseModel):
    message: str
    alert_type: Optional[str] = "info"  # "info", "warning", "maintenance"

class CreateAnnouncementRequest(BaseModel):
    message: str

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str
