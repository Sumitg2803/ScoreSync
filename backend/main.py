import os
import re
import json
import hmac
import hashlib
import base64
import urllib.request
import urllib.error
import random
import string
import secrets
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from pathlib import Path

import time
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends, Header, Request, Query, status
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from .models import (
    GameModel, PlayerModel, RoundModel, AuditEditModel, PenaltyConfigModel,
    CreateGameRequest, JoinGameRequest, AddRoundRequest, EditRoundRequest,
    JoinSpectatorRequest, UpdateAccessSettingsRequest, UpdateRoomThemeRequest, FestiveThemeRequest,
    UpdateRoundTimerRequest, ProposePenaltyRequest, VotePenaltyRequest,
    SubmitPlayerScoreRequest, RevokePlayerScoreRequest, ReviewPlayerScoreRequest,
    HostFillTimeoutRequest, EditDisputeRespondRequest, EditDisputeVoteRequest, AudienceTiebreakVoteRequest, NudgePlayerRequest,
    ChallengeHostRequest, ChallengeHostHistoryRequest, HostChallengeVoteRequest,
    FeedbackModel, CreateFeedbackRequest, UpdateFeedbackStatusRequest,
    MaintenanceConfigModel, UpdateMaintenanceRequest,
    PurgeStorageRequest, BroadcastAlertRequest, CreateAnnouncementRequest,
    ChangePasswordRequest
)
from .database import get_database
from .scoring import calculate_leaderboard

app = FastAPI(title="ScoreSync Unified Server", version="1.0.0")

# CORS setup (permits local dev Vite port 5173 and same-origin production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def serialize_public_game(game: GameModel) -> dict:
    """Strips private host_token and hidden cheated_count tags before returning or broadcasting"""
    res = game.dict()
    res.pop("host_token", None)
    for p in res.get("players", []):
        p.pop("cheated_count", None)
    res["leaderboard"] = calculate_leaderboard(game)
    res["spectator_count"] = len(game.spectators)
    return res


def compute_player_penalty(game: GameModel, player: PlayerModel) -> float:
    """Computes base or escalated penalty for a player based on hidden cheated_count"""
    base = float(game.penalty_config.proposed_penalty or 0)
    if base <= 0:
        return 0.0
    mult = float(game.penalty_config.proposed_multiplier or 1)
    if mult <= 1 or player.cheated_count <= 1:
        return base
    # 1st decline -> base, 2nd decline -> base * mult, 3rd -> base * (mult ** 2)
    return round(base * (mult ** (player.cheated_count - 1)), 2)


def generate_game_id() -> str:
    # 6-character clean alphanumeric code without confusing characters (0, O, 1, I)
    chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    return "".join(random.choice(chars) for _ in range(6))

# WebSocket Connection Manager for live game rooms, system broadcasts, and admin telemetry
class ConnectionManager:
    def __init__(self):
        self.active_rooms: Dict[str, List[WebSocket]] = {}
        self.admin_sockets: List[WebSocket] = []
        self.system_sockets: List[WebSocket] = []

    async def connect(self, game_id: str, websocket: WebSocket):
        await websocket.accept()
        if game_id not in self.active_rooms:
            self.active_rooms[game_id] = []
        self.active_rooms[game_id].append(websocket)
        asyncio.create_task(self.broadcast_admin_live_snapshot())

    def disconnect(self, game_id: str, websocket: WebSocket):
        if game_id in self.active_rooms:
            if websocket in self.active_rooms[game_id]:
                self.active_rooms[game_id].remove(websocket)
            if not self.active_rooms[game_id]:
                del self.active_rooms[game_id]
        try:
            asyncio.create_task(self.broadcast_admin_live_snapshot())
        except RuntimeError:
            pass

    async def connect_admin(self, websocket: WebSocket):
        await websocket.accept()
        self.admin_sockets.append(websocket)

    def disconnect_admin(self, websocket: WebSocket):
        if websocket in self.admin_sockets:
            self.admin_sockets.remove(websocket)

    async def connect_system(self, websocket: WebSocket):
        await websocket.accept()
        self.system_sockets.append(websocket)

    def disconnect_system(self, websocket: WebSocket):
        if websocket in self.system_sockets:
            self.system_sockets.remove(websocket)

    async def build_admin_live_snapshot(self) -> dict:
        db = get_database()
        cursor = db.games.find({"status": {"$in": ["waiting", "in_progress"]}}).sort("created_at", -1)
        games = await cursor.to_list(length=100)

        results = []
        for g in games:
            g_id = g.get("id", "")
            host_id = g.get("host_id", "")
            players = g.get("players", [])
            host_name = "Host"
            for p in players:
                if p.get("id") == host_id:
                    host_name = p.get("name", "Host")
                    break
            results.append({
                "id": g_id,
                "name": g.get("name", "ScoreSync Game"),
                "host_id": host_id,
                "host_name": host_name,
                "scoring_rule": g.get("scoring_rule", "highest_wins"),
                "status": g.get("status", "waiting"),
                "players_count": len(players),
                "rounds_count": len(g.get("rounds", [])),
                "spectators_count": len(g.get("spectators", [])),
                "connected_sockets": len(self.active_rooms.get(g_id, [])),
                "admission_locked": g.get("admission_locked", False),
                "allow_players": g.get("allow_players", True),
                "allow_viewers": g.get("allow_viewers", True),
                "created_at": g.get("created_at"),
                "last_activity_at": g.get("last_activity_at")
            })

        total_devices = sum(len(ws_list) for ws_list in self.active_rooms.values())
        active_rooms_conn = len([r for r, conns in self.active_rooms.items() if conns])
        live_cutoff = (datetime.utcnow() - timedelta(seconds=35)).isoformat()
        live_visitors = await db.live_presence.count_documents({
            "is_live": True,
            "last_seen_at": {"$gte": live_cutoff}
        })
        return {
            "event": "ADMIN_LIVE_UPDATE",
            "active_games_count": len(results),
            "active_rooms_with_connections": active_rooms_conn,
            "total_connected_devices": total_devices,
            "live_visitors": live_visitors,
            "active_games": results,
            "timestamp": datetime.utcnow().isoformat()
        }

    async def close_room(self, game_id: str):
        conns = self.active_rooms.pop(game_id, [])
        for ws in conns:
            try:
                await ws.close(code=4000)
            except Exception:
                pass
        await self.broadcast_admin_live_snapshot()

    async def broadcast_admin_live_snapshot(self):
        if not self.admin_sockets:
            return
        try:
            snapshot = await self.build_admin_live_snapshot()
            payload = json.dumps(snapshot, default=str)
        except Exception:
            return

        async def send_admin(ws: WebSocket):
            try:
                await ws.send_text(payload)
            except Exception:
                self.disconnect_admin(ws)

        await asyncio.gather(*[send_admin(ws) for ws in list(self.admin_sockets)], return_exceptions=True)

    async def broadcast_game_update(self, game_id: str, event_type: str, game_data: dict, meta: Optional[dict] = None):
        try:
            asyncio.create_task(self.broadcast_admin_live_snapshot())
        except RuntimeError:
            pass

        if game_id not in self.active_rooms:
            return

        connections = list(self.active_rooms.get(game_id, []))
        if not connections:
            return

        # Strip MongoDB _id if present to guarantee clean JSON serialization
        clean_game_data = {k: v for k, v in game_data.items() if k != "_id"}
        message = {
            "event": event_type,
            "game": clean_game_data,
            "meta": meta or {},
            "timestamp": datetime.utcnow().isoformat()
        }
        try:
            payload = json.dumps(message, default=str)
        except Exception as e:
            print(f"Error encoding broadcast payload: {e}")
            return

        async def send_to_client(ws: WebSocket):
            try:
                await ws.send_text(payload)
            except Exception:
                # Prune dead/stale socket immediately
                self.disconnect(game_id, ws)

        # Broadcast concurrently to all connected clients in parallel without blocking
        await asyncio.gather(*[send_to_client(conn) for conn in connections], return_exceptions=True)

    async def broadcast_global_alert(self, event_type: str, data: dict):
        # 1. Broadcast to all active game rooms
        room_ids = list(self.active_rooms.keys())
        for r_id in room_ids:
            await self.broadcast_game_update(r_id, event_type, {}, meta=data)

        # 2. Broadcast to all global website visitors (/ws/system)
        if self.system_sockets:
            payload = json.dumps({
                "event": event_type,
                "meta": data,
                "timestamp": datetime.utcnow().isoformat()
            }, default=str)

            async def send_sys(ws: WebSocket):
                try:
                    await ws.send_text(payload)
                except Exception:
                    self.disconnect_system(ws)

            await asyncio.gather(*[send_sys(ws) for ws in list(self.system_sockets)], return_exceptions=True)

manager = ConnectionManager()

# Background Task to auto-clean games with 1 hour of inactivity
import asyncio

async def _archive_game_for_analytics(db, game: dict):
    """Preserve lightweight match summary in db.match_history so Platform Analytics & Game History never disappear when expired rooms are cleaned up."""
    if not game or not game.get("id"):
        return
    # Never archive games created during Testing Mode
    if game.get("is_test"):
        return
    # Skip empty waiting rooms that were never started and have 0 rounds
    if game.get("status") == "waiting" and not game.get("rounds"):
        return
    players = game.get("players", [])
    host_id = game.get("host_id", "")
    host_player = next((p for p in players if p.get("id") == host_id), None)
    host_name = host_player.get("name", "Host") if host_player else "Host"
    started_at = game.get("started_at") or game.get("created_at") or datetime.utcnow().isoformat()
    ended_at = game.get("completed_at") or game.get("last_activity_at") or datetime.utcnow().isoformat()

    summary = {
        "id": game["id"],
        "name": game.get("name", "Game Night"),
        "host_name": host_name,
        "created_at": game.get("created_at") or datetime.utcnow().isoformat(),
        "started_at": started_at,
        "ended_at": ended_at,
        "completed_at": game.get("completed_at"),
        "status": game.get("status", "completed"),
        "scoring_rule": game.get("scoring_rule", "highest_wins"),
        "players_count": len(players),
        "rounds_count": len(game.get("rounds", [])),
        "spectators_count": len(game.get("spectators", [])),
    }
    await db.match_history.update_one({"id": game["id"]}, {"$set": summary}, upsert=True)


async def auto_clean_expired_games_loop():
    while True:
        try:
            await asyncio.sleep(300)  # Check every 5 minutes
            db = get_database()
            now = datetime.utcnow()
            
            # Find all games and check expiration
            cursor = db.games.find({})
            async for game in cursor:
                # 1. Completed games inactive for > 1 hour
                if game.get("status") == "completed" and game.get("completed_at"):
                    try:
                        completed_dt = datetime.fromisoformat(game["completed_at"].replace("Z", "+00:00")).replace(tzinfo=None)
                        if now - completed_dt > timedelta(hours=1):
                            await _archive_game_for_analytics(db, game)
                            await db.games.delete_one({"id": game["id"]})
                            continue
                    except Exception:
                        pass
                
                # 2. Abandoned games (waiting/in_progress with no activity for > 2 hours)
                last_act = game.get("last_activity_at") or game.get("created_at")
                if last_act:
                    try:
                        act_dt = datetime.fromisoformat(last_act.replace("Z", "+00:00")).replace(tzinfo=None)
                        if now - act_dt > timedelta(hours=2):
                            await _archive_game_for_analytics(db, game)
                            await db.games.delete_one({"id": game["id"]})
                    except Exception:
                        pass

            # 3. Auto-sync pending Cashfree tip settlements (Estimated -> Settled)
            try:
                await _sync_pending_tip_settlements(db, limit=10)
            except Exception:
                pass
        except Exception:
            pass

@app.on_event("startup")
async def startup_event():
    # Start auto-cleanup worker in background
    asyncio.create_task(auto_clean_expired_games_loop())
async def verify_host_token(game_id: str, x_host_token: Optional[str] = Header(None)):
    db = get_database()
    game = await db.games.find_one({"id": game_id})
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    if not x_host_token or game.get("host_token") != x_host_token:
        raise HTTPException(status_code=403, detail="Unauthorized: Only the host can perform this action")
    return game

# ----------------- API Endpoints -----------------

@app.api_route("/health", methods=["GET", "HEAD", "OPTIONS"])
async def health_check():
    """UptimeRobot ping target to keep Render alive 24/7 (supports GET, HEAD, OPTIONS)"""
    return {"status": "healthy", "service": "ScoreSync", "timestamp": datetime.utcnow().isoformat()}

@app.post("/api/games/create")
async def create_game(req: CreateGameRequest):
    maint = await get_public_maintenance_status()
    if maint.get("is_active"):
        raise HTTPException(status_code=503, detail=maint.get("message") or "ScoreSync is currently under maintenance.")

    db = get_database()
    game_id = generate_game_id()
    
    # Ensure ID uniqueness
    while await db.games.find_one({"id": game_id}):
        game_id = generate_game_id()

    host_id = f"host_{secrets.token_hex(4)}"
    host_token = secrets.token_hex(16)
    is_test_game = await _is_testing_mode(db)
    
    host_player = PlayerModel(
        id=host_id,
        name=req.host_name or "Host",
        connected=True,
    )

    new_game = GameModel(
        id=game_id,
        name=req.name,
        host_id=host_id,
        host_token=host_token,
        scoring_rule=req.scoring_rule,
        score_entry_mode=req.score_entry_mode,
        round_time_limit=max(10, min(600, int(req.round_time_limit or 60))),
        is_test=is_test_game,
        status="waiting",
        players=[host_player],
        rounds=[],
        audit_history=[],
    )

    await db.games.insert_one(new_game.dict())
    asyncio.create_task(manager.broadcast_admin_live_snapshot())

    response_data = new_game.dict()
    # Provide leaderboard calculation
    response_data["leaderboard"] = calculate_leaderboard(new_game)
    return response_data

def _is_authorized_room_member(game: GameModel, host_token: Optional[str], device_token: Optional[str]) -> bool:
    if host_token and hmac.compare_digest(host_token, game.host_token):
        return True
    if device_token:
        if any(p.device_token and p.device_token == device_token for p in game.players):
            return True
        if game.allow_viewers and device_token in game.spectators:
            return True
    return False


@app.get("/api/games/{game_id}")
async def get_game(
    game_id: str,
    x_host_token: Optional[str] = Header(None),
    x_device_token: Optional[str] = Header(None),
):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = GameModel(**game_dict)

    # Strict privacy: if host disabled audience/viewers, block unauthorized reads (e.g. via DevTools/API)
    if not game.allow_viewers and not _is_authorized_room_member(game, x_host_token, x_device_token):
        raise HTTPException(
            status_code=403,
            detail="Room is private. Host has restricted access."
        )
    
    # Check 1-hour host-inactivity rule if completed
    if game.status == "completed" and game.completed_at:
        completed_dt = datetime.fromisoformat(game.completed_at)
        if datetime.utcnow() - completed_dt > timedelta(hours=1):
            await db.games.delete_one({"id": game.id})
            raise HTTPException(status_code=410, detail="Game expired due to inactivity")

    return serialize_public_game(game)

@app.post("/api/games/{game_id}/join")
async def join_game(game_id: str, req: JoinGameRequest):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")

    game = GameModel(**game_dict)

    # 1. Check if this exact device is ALREADY in this game (Persistent Device Lock Reconnect)
    device_token = req.device_token or f"dev_{secrets.token_hex(12)}"
    existing_device_player = next((p for p in game.players if p.device_token and p.device_token == device_token), None)
    
    current_round = len(game.rounds) + 1
    
    if existing_device_player:
        player_id = existing_device_player.id
        existing_device_player.connected = True
        player_name = existing_device_player.name
    else:
        # Strictly enforce host admission permission BEFORE any name matching (prevents DevTools/name-hijack bypass)
        if not game.allow_players:
            if not game.allow_viewers:
                raise HTTPException(
                    status_code=403,
                    detail="Game room is locked. Host has closed all new entries."
                )
            raise HTTPException(
                status_code=403,
                detail="Host has closed entry for new players."
            )

        # Prevent impersonating an already-joined player's name from a different device
        existing_name_player = next(
            (p for p in game.players if p.name.strip().lower() == req.player_name.strip().lower()),
            None
        )
        if existing_name_player:
            raise HTTPException(
                status_code=409,
                detail="This player name is already taken in this room. Please choose another name."
            )

        # If admission is locked because Host is typing scores right now
        if game.admission_locked:
            raise HTTPException(
                status_code=423,
                detail="Host is entering scores right now. Please wait a moment until the new round starts!"
            )
        player_id = f"p_{secrets.token_hex(4)}"
        new_player = PlayerModel(
            id=player_id,
            name=req.player_name.strip(),
            connected=True,
            joined_at_round=current_round,
            device_token=device_token
        )
        game.players.append(new_player)
        player_name = new_player.name

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    await _archive_game_for_analytics(db, game.dict())

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)

    # Broadcast player joined update via WebSocket with toast metadata (only if newly added or reconnected)
    await manager.broadcast_game_update(
        game.id,
        "PLAYER_JOINED",
        game_res,
        meta={
            "playerName": player_name,
            "playerCount": len(game.players),
            "message": f"🎉 Player Joined: {player_name} has joined the game! ({len(game.players)} players)"
        }
    )

    return {
        "player_id": player_id,
        "device_token": device_token,
        "game": game_res
    }

@app.post("/api/games/{game_id}/join-spectator")
async def join_spectator(game_id: str, req: JoinSpectatorRequest):
    """Audience member joins to spectate an ongoing game (bypasses admission lock, no name required)"""
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")

    game = GameModel(**game_dict)
    # Check host permission for audience/spectators
    if not game.allow_viewers:
        if not game.allow_players:
            raise HTTPException(
                status_code=403,
                detail="Game room is locked. Host has closed all new entries."
            )
        raise HTTPException(
            status_code=403,
            detail="Host has restricted audience entry for this game."
        )

    if game.status == "completed":
        raise HTTPException(
            status_code=400,
            detail="This match has already ended."
        )

    device_token = req.device_token or f"spec_{secrets.token_hex(12)}"
    if device_token not in game.spectators:
        game.spectators.append(device_token)
        game.last_activity_at = datetime.utcnow().isoformat()
        await db.games.update_one(
            {"id": game.id},
            {"$set": {"spectators": game.spectators, "last_activity_at": game.last_activity_at}}
        )

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)
    game_res["spectator_count"] = len(game.spectators)

    # Broadcast updated spectator count silently (no toast on join/leave)
    await manager.broadcast_game_update(
        game.id,
        "SPECTATOR_COUNT_CHANGED",
        game_res,
        meta={"spectator_count": len(game.spectators)}
    )

    return {
        "device_token": device_token,
        "game": game_res,
        "spectator_count": len(game.spectators)
    }

@app.post("/api/games/{game_id}/leave-spectator")
async def leave_spectator(game_id: str, device_token: Optional[str] = None):
    """Audience member exits spectator mode"""
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        return {"status": "ok"}

    game = GameModel(**game_dict)
    if device_token and device_token in game.spectators:
        game.spectators.remove(device_token)
        game.last_activity_at = datetime.utcnow().isoformat()
        await db.games.update_one(
            {"id": game.id},
            {"$set": {"spectators": game.spectators, "last_activity_at": game.last_activity_at}}
        )

        game_res = game.dict()
        del game_res["host_token"]
        game_res["leaderboard"] = calculate_leaderboard(game)
        game_res["spectator_count"] = len(game.spectators)

        # Broadcast updated spectator count silently
        await manager.broadcast_game_update(
            game.id,
            "SPECTATOR_COUNT_CHANGED",
            game_res,
            meta={"spectator_count": len(game.spectators)}
        )
    return {"status": "ok", "spectator_count": len(game.spectators)}

@app.post("/api/games/{game_id}/access-settings")
async def update_access_settings(game_id: str, req: UpdateAccessSettingsRequest, x_host_token: Optional[str] = Header(None)):
    """Host updates room admission permissions (allow_players, allow_viewers)"""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    game.allow_players = req.allow_players
    game.allow_viewers = req.allow_viewers
    game.last_activity_at = datetime.utcnow().isoformat()

    await db.games.update_one(
        {"id": game.id},
        {"$set": {
            "allow_players": game.allow_players,
            "allow_viewers": game.allow_viewers,
            "last_activity_at": game.last_activity_at
        }}
    )

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)
    game_res["spectator_count"] = len(game.spectators)

    # Broadcast access settings change to all connected devices in the room
    await manager.broadcast_game_update(
        game.id,
        "ACCESS_SETTINGS_CHANGED",
        game_res,
        meta={
            "allow_players": game.allow_players,
            "allow_viewers": game.allow_viewers
        }
    )
    return game_res

@app.post("/api/games/{game_id}/room-theme")
async def update_room_theme(game_id: str, req: UpdateRoomThemeRequest, x_host_token: Optional[str] = Header(None)):
    """Host sets or clears a room-only theme (birthday / party / none) that overrides any global festive theme inside this room."""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    game.room_theme = req.room_theme
    game.last_activity_at = datetime.utcnow().isoformat()

    await db.games.update_one(
        {"id": game.id},
        {"$set": {
            "room_theme": game.room_theme,
            "last_activity_at": game.last_activity_at
        }}
    )

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)
    game_res["spectator_count"] = len(game.spectators)

    await manager.broadcast_game_update(
        game.id,
        "ROOM_THEME_UPDATED",
        game_res,
        meta={"room_theme": game.room_theme}
    )
    return game_res

@app.post("/api/games/{game_id}/lock-admission")
async def lock_admission(game_id: str, lock: bool, x_host_token: Optional[str] = Header(None)):
    """Locks or unlocks player admission when host is entering/editing scores"""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    game.admission_locked = lock
    await db.games.update_one({"id": game.id}, {"$set": {"admission_locked": lock}})
    return {"admission_locked": lock}

async def perform_host_transfer(game: GameModel, new_host: PlayerModel, db):
    """Core logic to transfer host ownership, scrub old host, and broadcast to all devices"""
    old_host = next((p for p in game.players if p.id == game.host_id), None)
    old_host_name = old_host.name if old_host else "Previous Host"
    new_host_name = new_host.name

    # Generate fresh host token for the new host
    new_token = secrets.token_hex(16)
    game.host_id = new_host.id
    game.host_token = new_token

    # Remove the old host from the game players list & scrub historical rounds
    game.players = [p for p in game.players if p.id != old_host.id] if old_host else game.players
    if old_host:
        for r in game.rounds:
            if old_host.id in r.scores:
                del r.scores[old_host.id]

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    await _archive_game_for_analytics(db, game.dict())

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)
    game_res["spectator_count"] = len(game.spectators)

    # Broadcast host transfer event to all connected devices
    await manager.broadcast_game_update(
        game.id,
        "HOST_TRANSFERRED",
        game_res,
        meta={
            "newHostId": new_host.id,
            "newHostToken": new_token,
            "oldHostName": old_host_name,
            "newHostName": new_host_name,
            "spectator_count": len(game.spectators),
            "message": f"👑 Host Transferred: {new_host_name} is now the Host! {old_host_name} has left."
        }
    )

    return {"status": "transferred", "new_host_id": new_host.id, "spectator_count": len(game.spectators)}

@app.post("/api/games/{game_id}/start-host-roulette")
async def start_host_roulette(game_id: str, x_host_token: Optional[str] = Header(None)):
    """Initiates a synchronized 5-second random host roulette broadcast to all connected devices"""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)

    candidates = [p for p in game.players if p.id != game.host_id]
    if not candidates:
        raise HTTPException(status_code=400, detail="No other players available to transfer host to")

    # Pick winner upfront
    winner = secrets.choice(candidates)
    old_host = next((p for p in game.players if p.id == game.host_id), None)
    old_host_name = old_host.name if old_host else "Host"

    # Prepare clean response data
    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)
    game_res["spectator_count"] = len(game.spectators)

    # Broadcast HOST_ROULETTE_STARTED to all connected devices (Host, Players, Audience)
    await manager.broadcast_game_update(
        game.id,
        "HOST_ROULETTE_STARTED",
        game_res,
        meta={
            "candidates": [{"id": p.id, "name": p.name} for p in candidates],
            "winnerId": winner.id,
            "winnerName": winner.name,
            "durationMs": 5000,
            "oldHostName": old_host_name,
        }
    )

    # Schedule background execution of transfer after 5.2 seconds so animation finishes on all screens
    async def complete_roulette_transfer():
        try:
            await asyncio.sleep(5.2)
            latest = await db.games.find_one({"id": game.id})
            if latest:
                latest_game = GameModel(**latest)
                w = next((p for p in latest_game.players if p.id == winner.id), None)
                if w:
                    await perform_host_transfer(latest_game, w, db)
        except Exception as e:
            print(f"Error in complete_roulette_transfer: {e}")

    asyncio.create_task(complete_roulette_transfer())

    return {
        "status": "roulette_started",
        "winner_id": winner.id,
        "winner_name": winner.name,
        "duration_ms": 5000
    }

@app.post("/api/games/{game_id}/transfer-host")
async def transfer_host(game_id: str, new_host_id: str, x_host_token: Optional[str] = Header(None)):
    """Transfers host ownership manually to a chosen player and removes the previous host"""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)

    new_host = next((p for p in game.players if p.id == new_host_id), None)
    if not new_host:
        raise HTTPException(status_code=400, detail="Selected player not found in this game")

    return await perform_host_transfer(game, new_host, db)

@app.post("/api/games/{game_id}/leave")
async def leave_game(game_id: str, player_id: str):
    """Player exits game: removes player, deletes scores, and recalculates standings"""
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")

    game = GameModel(**game_dict)
    leaving_player = next((p for p in game.players if p.id == player_id), None)
    if not leaving_player:
        return {"status": "already_left"}

    player_name = leaving_player.name
    # Remove player from players list
    game.players = [p for p in game.players if p.id != player_id]

    # Remove player's scores from all past rounds
    for r in game.rounds:
        if player_id in r.scores:
            del r.scores[player_id]

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    await _archive_game_for_analytics(db, game.dict())

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)

    # Broadcast player left update via WebSocket with toast metadata
    await manager.broadcast_game_update(
        game.id,
        "PLAYER_LEFT",
        game_res,
        meta={
            "playerName": player_name,
            "playerCount": len(game.players),
            "message": f"🚪 Player Left: {player_name} has exited the game ({len(game.players)} players remaining)"
        }
    )

    return {"status": "left", "player_id": player_id}

@app.post("/api/games/{game_id}/start")
async def start_game(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    
    game = GameModel(**game_dict)
    if game.score_entry_mode == "player":
        if not game.penalty_config.is_proposed:
            raise HTTPException(
                status_code=400,
                detail="Host must propose penalty and multiplier rules and pass 100% participation + >50% player vote before starting."
            )
        total_players = max(1, len(game.players))
        voted_players = sum(1 for p in game.players if p.id in game.penalty_config.votes)
        if voted_players < len(game.players):
            raise HTTPException(
                status_code=400,
                detail="All joined players (100%) must cast their vote before starting."
            )
        yes_votes = sum(1 for v in game.penalty_config.votes.values() if v)
        if yes_votes <= total_players / 2:
            raise HTTPException(
                status_code=400,
                detail="Proposed penalty rules must pass >50% player vote before starting."
            )
        game.penalty_config.locked = True

    game.status = "in_progress"
    now_z = datetime.utcnow().isoformat() + "Z"
    game.started_at = now_z
    game.current_round_started_at = now_z
    game.is_paused = False
    game.paused_at = None
    game.total_paused_seconds = 0
    game.round_paused_seconds = 0
    game.last_activity_at = datetime.utcnow().isoformat()

    await db.games.update_one({"id": game.id}, {"$set": game.dict()})

    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "GAME_STARTED", game_res)
    return game_res


# ----------------- Player-Entry Mode: Waiting Room Timer & Penalty Voting -----------------

@app.post("/api/games/{game_id}/round-timer")
async def set_round_timer(game_id: str, req: UpdateRoundTimerRequest, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    game.round_time_limit = max(10, min(600, int(req.round_time_limit)))
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"round_time_limit": game.round_time_limit, "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "ROUND_TIMER_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/open-penalty-voting")
async def open_penalty_voting(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if game.status != "waiting":
        raise HTTPException(status_code=400, detail="Game has already started.")
    if game.score_entry_mode != "player":
        raise HTTPException(status_code=400, detail="Penalty voting is only for Each Player Enters Own mode.")

    game.penalty_voting_open = True
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"penalty_voting_open": True, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "PENALTY_VOTING_STARTED", game_res)
    return game_res


@app.post("/api/games/{game_id}/propose-penalty")
async def propose_penalty(game_id: str, req: ProposePenaltyRequest, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if game.status != "waiting":
        raise HTTPException(status_code=400, detail="Penalty rules cannot be changed after game starts.")
    if game.penalty_config.is_proposed:
        raise HTTPException(status_code=400, detail="Revoke the current proposal before changing penalty or multiplier values.")

    game.penalty_config.proposed_penalty = max(0.0, float(req.proposed_penalty))
    game.penalty_config.proposed_multiplier = max(1.0, float(req.proposed_multiplier))
    game.penalty_config.is_proposed = True
    game.penalty_config.votes = {game.host_id: True}
    game.penalty_config.penalty_votes = {game.host_id: True}
    game.penalty_config.multiplier_votes = {game.host_id: True}

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"penalty_config": game.penalty_config.dict(), "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "PENALTY_PROPOSED", game_res)
    return game_res


@app.post("/api/games/{game_id}/revoke-penalty")
async def revoke_penalty(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if game.status != "waiting":
        raise HTTPException(status_code=400, detail="Penalty rules cannot be revoked after game starts.")

    game.penalty_config.is_proposed = False
    game.penalty_config.votes = {}
    game.penalty_config.penalty_votes = {}
    game.penalty_config.multiplier_votes = {}

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"penalty_config": game.penalty_config.dict(), "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "PENALTY_REVOKED", game_res)
    return game_res


def _resolve_acting_player(
    game: GameModel,
    player_id: Optional[str],
    device_token: Optional[str],
    x_host_token: Optional[str],
) -> Optional[PlayerModel]:
    """Resolves the acting player safely without letting a shared browser host_token hijack a player's submission"""
    if player_id:
        target = next((p for p in game.players if p.id == player_id), None)
        if not target:
            return None
        if target.id == game.host_id:
            if x_host_token and hmac.compare_digest(x_host_token, game.host_token):
                return target
            if device_token and target.device_token and target.device_token == device_token:
                return target
            return None
        if device_token and target.device_token and target.device_token != device_token:
            return None
        return target

    # Fallback when player_id is omitted: check device_token BEFORE x_host_token
    if device_token:
        p = next((p for p in game.players if p.device_token and p.device_token == device_token), None)
        if p:
            return p
    if x_host_token and hmac.compare_digest(x_host_token, game.host_token):
        return next((p for p in game.players if p.id == game.host_id), None)
    return None


@app.post("/api/games/{game_id}/vote-penalty")
async def vote_penalty(
    game_id: str,
    req: VotePenaltyRequest,
    x_host_token: Optional[str] = Header(None),
):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    if game.status != "waiting":
        raise HTTPException(status_code=400, detail="Penalty voting is closed once the game starts.")
    if not game.penalty_config.is_proposed:
        raise HTTPException(status_code=400, detail="Voting is not active right now. Wait for the Host to propose rules.")

    voter = _resolve_acting_player(game, req.player_id, req.device_token, x_host_token)
    if not voter:
        raise HTTPException(status_code=403, detail="Only joined waiting-room players can vote.")

    game.penalty_config.votes[voter.id] = req.agree
    game.penalty_config.penalty_votes[voter.id] = req.agree
    game.penalty_config.multiplier_votes[voter.id] = req.agree

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"penalty_config": game.penalty_config.dict(), "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "PENALTY_VOTED", game_res)
    return game_res


# ----------------- Player-Entry Mode: Round Submission, Revoke, Approve/Decline & Finalize -----------------

@app.post("/api/games/{game_id}/rounds/open-entry")
async def open_round_entry(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if game.score_entry_mode != "player":
        raise HTTPException(status_code=400, detail="This game is in Host Score Entry mode.")
    if game.is_paused:
        raise HTTPException(status_code=400, detail="Match is paused! Resume before starting round entry.")
    if game.active_round_entry:
        return serialize_public_game(game)

    now = datetime.utcnow()
    expires = now + timedelta(seconds=game.round_time_limit or 60)
    game.active_round_entry = {
        "round_number": len(game.rounds) + 1,
        "started_at": now.isoformat() + "Z",
        "expires_at": expires.isoformat() + "Z",
        "submissions": {}
    }
    game.last_activity_at = now.isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"active_round_entry": game.active_round_entry, "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "ROUND_ENTRY_OPENED", game_res)
    return game_res


@app.get("/api/games/{game_id}/my-cheat-status")
async def get_my_cheat_status(game_id: str, device_token: str = Query(...)):
    """Private endpoint so only the tagged player sees the caring ScoreSync anti-cheat warning"""
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    player = next((p for p in game.players if p.device_token and p.device_token == device_token), None)
    if not player:
        return {"is_flagged": False, "next_penalty": float(game.penalty_config.proposed_penalty or 0), "multiplier": float(game.penalty_config.proposed_multiplier or 1)}

    base = float(game.penalty_config.proposed_penalty or 0)
    mult = float(game.penalty_config.proposed_multiplier or 1)
    # Next penalty if declined again
    if player.cheated_count > 0:
        next_pen = round(base * (mult ** player.cheated_count), 2) if mult > 1 else base
    else:
        next_pen = base
    return {
        "is_flagged": player.cheated_count > 0,
        "next_penalty": next_pen,
        "base_penalty": base,
        "multiplier": mult,
        "scoring_rule": game.scoring_rule
    }


@app.post("/api/games/{game_id}/rounds/cancel-entry")
async def cancel_round_entry(game_id: str, x_host_token: Optional[str] = Header(None)):
    """Allows Host to cancel an accidentally opened Round Complete entry immediately."""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        return serialize_public_game(game)

    cancelled_round = game.active_round_entry.get("round_number")
    game.active_round_entry = None
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"active_round_entry": None, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "ROUND_ENTRY_CANCELLED",
        game_res,
        meta={"round_number": cancelled_round},
    )
    return game_res


@app.post("/api/games/{game_id}/rounds/submit-score")
async def submit_player_score(
    game_id: str,
    req: SubmitPlayerScoreRequest,
    x_host_token: Optional[str] = Header(None),
):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No round score entry is currently open.")

    player = _resolve_acting_player(game, req.player_id, req.device_token, x_host_token)
    if not player:
        raise HTTPException(status_code=403, detail="Unauthorized player.")

    submissions = game.active_round_entry.setdefault("submissions", {})
    existing = submissions.get(player.id)
    is_host_player = player.id == game.host_id

    if not is_host_player:
        # Check countdown expiry unless player is re-entering after being declined
        expires_dt = _parse_utc(game.active_round_entry.get("expires_at"))
        was_declined = existing and existing.get("status") == "declined"
        if not was_declined and expires_dt and datetime.utcnow() > expires_dt:
            raise HTTPException(status_code=400, detail="Time is up! Host will enter your score.")

    raw_score = float(req.score)
    penalty_applied = 0.0
    if existing and existing.get("status") == "declined":
        penalty_applied = compute_player_penalty(game, player)

    final_score = raw_score
    if penalty_applied > 0:
        final_score = (raw_score - penalty_applied) if game.scoring_rule == "highest_wins" else (raw_score + penalty_applied)

    submissions[player.id] = {
        "raw_score": raw_score,
        "penalty_applied": penalty_applied,
        "final_score": round(final_score, 2),
        "status": "approved" if is_host_player else "pending",
        "host_entered": False,
        "submitted_at": datetime.utcnow().isoformat() + "Z"
    }
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"active_round_entry": game.active_round_entry, "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "ROUND_SUBMISSION_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/nudge")
async def nudge_slow_player(
    game_id: str,
    req: NudgePlayerRequest,
    x_host_token: Optional[str] = Header(None),
):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No active round entry right now.")

    target = next((p for p in game.players if p.id == req.player_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Player not found.")

    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "PLAYER_NUDGED",
        game_res,
        meta={
            "target_player_id": target.id,
            "player_name": target.name,
            "message": "⏰ Everyone is waiting for your score!",
        },
    )
    return {"status": "nudged", "player_id": target.id}


@app.post("/api/games/{game_id}/rounds/revoke-score")
async def revoke_player_score(
    game_id: str,
    req: RevokePlayerScoreRequest,
    x_host_token: Optional[str] = Header(None),
):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No round score entry is currently open.")

    player = _resolve_acting_player(game, req.player_id, req.device_token, x_host_token)
    if not player:
        raise HTTPException(status_code=403, detail="Unauthorized.")

    submissions = game.active_round_entry.setdefault("submissions", {})
    existing = submissions.get(player.id)
    if existing and existing.get("status") == "declined":
        raise HTTPException(status_code=400, detail="Declined scores must be re-submitted.")

    submissions[player.id] = {
        "raw_score": 0,
        "penalty_applied": 0,
        "final_score": 0,
        "status": "revoked",
        "host_entered": False,
        "submitted_at": datetime.utcnow().isoformat() + "Z"
    }
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"active_round_entry": game.active_round_entry, "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "ROUND_SUBMISSION_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/nudge")
async def nudge_slow_player(
    game_id: str,
    req: NudgePlayerRequest,
    x_host_token: Optional[str] = Header(None),
):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No active round entry right now.")

    target = next((p for p in game.players if p.id == req.player_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Player not found.")

    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "PLAYER_NUDGED",
        game_res,
        meta={
            "target_player_id": target.id,
            "player_name": target.name,
            "message": "⏰ Everyone is waiting for your score!",
        },
    )
    return {"status": "nudged", "player_id": target.id}


@app.post("/api/games/{game_id}/rounds/review-score")
async def review_player_score(game_id: str, req: ReviewPlayerScoreRequest, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No round score entry is open.")

    submissions = game.active_round_entry.setdefault("submissions", {})
    sub = submissions.get(req.player_id)
    if not sub or sub.get("status") not in ["pending", "approved"]:
        raise HTTPException(status_code=400, detail="Player has no pending score to review.")

    if req.decision == "approve":
        sub["status"] = "approved"
    else:
        sub["status"] = "declined"
        target_player = next((p for p in game.players if p.id == req.player_id), None)
        if target_player:
            target_player.cheated_count += 1

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "ROUND_SUBMISSION_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/nudge")
async def nudge_slow_player(
    game_id: str,
    req: NudgePlayerRequest,
    x_host_token: Optional[str] = Header(None),
):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No active round entry right now.")

    target = next((p for p in game.players if p.id == req.player_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Player not found.")

    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "PLAYER_NUDGED",
        game_res,
        meta={
            "target_player_id": target.id,
            "player_name": target.name,
            "message": "⏰ Everyone is waiting for your score!",
        },
    )
    return {"status": "nudged", "player_id": target.id}


@app.post("/api/games/{game_id}/rounds/host-fill-timeout")
async def host_fill_timeout_score(game_id: str, req: HostFillTimeoutRequest, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No round score entry is open.")

    target_player = next((p for p in game.players if p.id == req.player_id), None)
    if not target_player:
        raise HTTPException(status_code=404, detail="Player not found.")

    raw_score = float(req.score)
    penalty = 0.0
    if req.apply_penalty:
        target_player.cheated_count += 1
        penalty = compute_player_penalty(game, target_player)

    final_score = raw_score
    if penalty > 0:
        final_score = (raw_score - penalty) if game.scoring_rule == "highest_wins" else (raw_score + penalty)

    submissions = game.active_round_entry.setdefault("submissions", {})
    submissions[target_player.id] = {
        "raw_score": raw_score,
        "penalty_applied": penalty,
        "final_score": round(final_score, 2),
        "status": "approved",
        "host_entered": True,
        "submitted_at": datetime.utcnow().isoformat() + "Z"
    }
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "ROUND_SUBMISSION_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/nudge")
async def nudge_slow_player(
    game_id: str,
    req: NudgePlayerRequest,
    x_host_token: Optional[str] = Header(None),
):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    game = GameModel(**game_dict)
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No active round entry right now.")

    target = next((p for p in game.players if p.id == req.player_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Player not found.")

    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "PLAYER_NUDGED",
        game_res,
        meta={
            "target_player_id": target.id,
            "player_name": target.name,
            "message": "⏰ Everyone is waiting for your score!",
        },
    )
    return {"status": "nudged", "player_id": target.id}


@app.post("/api/games/{game_id}/rounds/finalize")
async def finalize_player_round(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if game.is_paused:
        raise HTTPException(status_code=400, detail="Match is paused! Resume before finalizing.")
    if not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No open round entry to finalize.")

    submissions = game.active_round_entry.get("submissions", {})
    for p in game.players:
        sub = submissions.get(p.id)
        if not sub or sub.get("status") != "approved":
            raise HTTPException(status_code=400, detail=f"Waiting for {p.name}'s score to be approved.")

    round_number = int(game.active_round_entry.get("round_number", len(game.rounds) + 1))
    final_scores = {p.id: float(submissions[p.id]["final_score"]) for p in game.players}

    now_dt = datetime.utcnow()
    round_start_dt = _parse_utc(game.current_round_started_at or game.started_at)
    raw_elapsed = int((now_dt - round_start_dt).total_seconds()) if round_start_dt else 0
    round_dur = max(0, raw_elapsed - int(game.round_paused_seconds or 0))

    game.rounds.append(RoundModel(round_number=round_number, scores=final_scores, duration_seconds=round_dur))
    game.active_round_entry = None
    game.current_round_started_at = now_dt.isoformat() + "Z"
    game.round_paused_seconds = 0
    game.last_activity_at = now_dt.isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})

    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "ROUND_COMPLETED_CELEBRATION",
        game_res,
        meta={"round_number": round_number}
    )
    return game_res

@app.post("/api/games/{game_id}/rounds")
async def add_round(game_id: str, req: AddRoundRequest, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()

    game = GameModel(**game_dict)
    if game.is_paused:
        raise HTTPException(status_code=400, detail="Match is paused! Resume before saving a round.")

    now_dt = datetime.utcnow()
    round_start_dt = _parse_utc(game.current_round_started_at or game.started_at)
    raw_elapsed = int((now_dt - round_start_dt).total_seconds()) if round_start_dt else 0
    round_dur = max(0, raw_elapsed - int(game.round_paused_seconds or 0))

    round_number = len(game.rounds) + 1
    new_round = RoundModel(
        round_number=round_number,
        scores=req.scores,
        note=req.note,
        duration_seconds=round_dur,
    )
    game.rounds.append(new_round)
    game.current_round_started_at = now_dt.isoformat() + "Z"
    game.round_paused_seconds = 0
    game.last_activity_at = now_dt.isoformat()

    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    await _archive_game_for_analytics(db, game.dict())

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)

    await manager.broadcast_game_update(game.id, "ROUND_ADDED", game_res)
    return game_res

@app.put("/api/games/{game_id}/rounds/{round_number}")
async def edit_round(game_id: str, round_number: int, req: EditRoundRequest, x_host_token: Optional[str] = Header(None)):
    """Historical round editing: direct in host mode, player-approval + anti-cheat vote in player mode"""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()

    game = GameModel(**game_dict)
    target_round = next((r for r in game.rounds if r.round_number == round_number), None)
    if not target_round:
        raise HTTPException(status_code=404, detail="Round not found")

    old_scores = dict(target_round.scores)

    if game.score_entry_mode == "player":
        if game.pending_edit_dispute:
            raise HTTPException(status_code=400, detail="An edit approval is already in progress.")

        # Apply host's own score change directly if any
        if game.host_id in req.scores:
            target_round.scores[game.host_id] = float(req.scores[game.host_id])

        # Find first non-host player whose score changed
        changed_player = None
        for p in game.players:
            if p.id == game.host_id:
                continue
            new_val = float(req.scores.get(p.id, old_scores.get(p.id, 0)))
            old_val = float(old_scores.get(p.id, 0))
            if new_val != old_val:
                changed_player = (p, old_val, new_val)
                break

        if not changed_player:
            # Only host score changed (or no changes)
            if req.note is not None:
                target_round.note = req.note
            game.last_activity_at = datetime.utcnow().isoformat()
            await db.games.update_one({"id": game.id}, {"$set": game.dict()})
            game_res = serialize_public_game(game)
            await manager.broadcast_game_update(game.id, "ROUND_EDITED", game_res)
            return game_res

        p_obj, old_val, new_val = changed_player
        game.pending_edit_dispute = {
            "id": secrets.token_hex(4),
            "round_number": round_number,
            "target_player_id": p_obj.id,
            "target_player_name": p_obj.name,
            "old_score": old_val,
            "new_score": new_val,
            "status": "awaiting_player",
            "votes": {},
            "created_at": datetime.utcnow().isoformat() + "Z"
        }
        game.last_activity_at = datetime.utcnow().isoformat()
        await db.games.update_one({"id": game.id}, {"$set": game.dict()})
        game_res = serialize_public_game(game)
        await manager.broadcast_game_update(game.id, "EDIT_APPROVAL_REQUESTED", game_res)
        return game_res

    # Standard Host Mode edit
    target_round.scores = req.scores
    if req.note is not None:
        target_round.note = req.note

    audit_entry = AuditEditModel(
        round_number=round_number,
        edited_by=game.host_id,
        old_scores=old_scores,
        new_scores=req.scores
    )
    game.audit_history.append(audit_entry)
    game.last_activity_at = datetime.utcnow().isoformat()

    await db.games.update_one({"id": game.id}, {"$set": game.dict()})

    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "ROUND_EDITED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-respond")
async def respond_edit_dispute(game_id: str, req: EditDisputeRespondRequest):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute:
        raise HTTPException(status_code=400, detail="No pending edit approval.")

    player = _resolve_acting_player(game, req.player_id, req.device_token, None)
    if not player or player.id != dispute.get("target_player_id"):
        raise HTTPException(status_code=403, detail="Only the affected player can respond.")

    if req.decision == "approve":
        target_round = next((r for r in game.rounds if r.round_number == dispute["round_number"]), None)
        if target_round:
            old_scores = dict(target_round.scores)
            target_round.scores[player.id] = float(dispute["new_score"])
            game.audit_history.append(AuditEditModel(
                round_number=dispute["round_number"],
                edited_by=game.host_id,
                old_scores=old_scores,
                new_scores=dict(target_round.scores)
            ))
        game.pending_edit_dispute = None
        game.last_activity_at = datetime.utcnow().isoformat()
        await db.games.update_one({"id": game.id}, {"$set": game.dict()})
        game_res = serialize_public_game(game)
        await manager.broadcast_game_update(
            game.id,
            "EDIT_DISPUTE_RESOLVED",
            game_res,
            meta={"outcome": "approved", "target_player_id": player.id}
        )
        return game_res

    # Automatically move to Room Vote when declined by the player
    dispute["status"] = "awaiting_room_vote"
    dispute["votes"] = {}
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"pending_edit_dispute": dispute, "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "EDIT_VOTE_STARTED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-escalate")
async def escalate_edit_dispute(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute:
        raise HTTPException(status_code=400, detail="No pending edit dispute to escalate.")

    dispute["status"] = "awaiting_room_vote"
    dispute["votes"] = {}
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"pending_edit_dispute": dispute, "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "EDIT_VOTE_STARTED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-vote")
async def vote_edit_dispute(
    game_id: str,
    req: EditDisputeVoteRequest,
    x_host_token: Optional[str] = Header(None),
):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute or dispute.get("status") != "awaiting_room_vote":
        raise HTTPException(status_code=400, detail="No active room vote right now.")

    voter = _resolve_acting_player(game, req.player_id, req.device_token, x_host_token)
    if not voter or voter.id in (game.host_id, dispute.get("target_player_id")):
        raise HTTPException(status_code=403, detail="Host and the affected player cannot vote on this dispute.")

    votes = dispute.setdefault("votes", {})
    votes[voter.id] = req.support

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": {"pending_edit_dispute": dispute, "last_activity_at": game.last_activity_at}})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "EDIT_VOTE_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-finalize")
async def finalize_edit_dispute(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute or dispute.get("status") != "awaiting_room_vote":
        raise HTTPException(status_code=400, detail="No active room vote to finalize.")

    votes = dispute.get("votes", {})
    eligible_ids = [p.id for p in game.players if p.id not in (game.host_id, dispute.get("target_player_id"))]
    eligible_count = len(eligible_ids)
    voted_count = sum(1 for pid in votes if pid in eligible_ids)

    if eligible_count > 0 and voted_count < eligible_count:
        raise HTTPException(status_code=400, detail="All eligible players (100%) must vote before finalizing.")

    host_votes = sum(1 for pid, v in votes.items() if pid in eligible_ids and v == "host")
    player_votes = sum(1 for pid, v in votes.items() if pid in eligible_ids and v == "player")
    total_cast = host_votes + player_votes

    if total_cast > 0 and host_votes == player_votes:
        raise HTTPException(status_code=400, detail="Votes are tied! Use Audience Tie-Breaker or Fate Coin.")

    # Decision requires strictly more than 50% majority for Host's edit
    if total_cast > 0 and host_votes > total_cast / 2:
        target_player = next((p for p in game.players if p.id == dispute["target_player_id"]), None)
        penalty = 0.0
        if target_player:
            target_player.cheated_count += 1
            penalty = compute_player_penalty(game, target_player)
        new_score = float(dispute["new_score"])
        final_score = (new_score - penalty) if game.scoring_rule == "highest_wins" else (new_score + penalty)

        target_round = next((r for r in game.rounds if r.round_number == dispute["round_number"]), None)
        if target_round:
            old_scores = dict(target_round.scores)
            target_round.scores[dispute["target_player_id"]] = round(final_score, 2)
            game.audit_history.append(AuditEditModel(
                round_number=dispute["round_number"],
                edited_by=game.host_id,
                old_scores=old_scores,
                new_scores=dict(target_round.scores)
            ))
        game.pending_edit_dispute = None
        game.last_activity_at = datetime.utcnow().isoformat()
        await db.games.update_one({"id": game.id}, {"$set": game.dict()})
        game_res = serialize_public_game(game)
        await manager.broadcast_game_update(
            game.id,
            "EDIT_DISPUTE_RESOLVED",
            game_res,
            meta={
                "outcome": "host_won",
                "target_player_id": dispute["target_player_id"],
                "taunt": "😏 Nice try! Better staying honest next time — penalty applied!"
            }
        )
        return game_res

    # Otherwise (>50% not achieved by Host), keep old score and no penalty
    target_id = dispute["target_player_id"]
    game.pending_edit_dispute = None
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "EDIT_DISPUTE_RESOLVED",
        game_res,
        meta={"outcome": "player_won", "target_player_id": target_id}
    )
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-pass-audience")
async def pass_edit_to_audience(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute or dispute.get("status") != "awaiting_room_vote":
        raise HTTPException(status_code=400, detail="No active room vote to pass to audience.")
    if not game.spectators:
        raise HTTPException(status_code=400, detail="No audience members in the room. Use Fate Coin instead.")

    dispute["status"] = "awaiting_audience_tiebreak"
    dispute["audience_votes"] = {}
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"pending_edit_dispute": dispute, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "EDIT_AUDIENCE_TIEBREAK_STARTED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-audience-vote")
async def vote_edit_audience_tiebreak(game_id: str, req: AudienceTiebreakVoteRequest):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute or dispute.get("status") != "awaiting_audience_tiebreak":
        raise HTTPException(status_code=400, detail="No active audience tie-breaker right now.")
    if not req.device_token or req.device_token not in game.spectators:
        raise HTTPException(status_code=403, detail="Only connected audience members can vote in this tie-breaker.")

    aud_votes = dispute.setdefault("audience_votes", {})
    aud_votes[req.device_token] = req.support
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"pending_edit_dispute": dispute, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "EDIT_AUDIENCE_VOTE_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-audience-finalize")
async def finalize_edit_audience_tiebreak(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute or dispute.get("status") != "awaiting_audience_tiebreak":
        raise HTTPException(status_code=400, detail="No active audience tie-breaker to finalize.")

    aud_votes = dispute.get("audience_votes", {})
    eligible_aud = [s for s in game.spectators if s in aud_votes]
    if len(game.spectators) > 0 and len(eligible_aud) < len(game.spectators):
        raise HTTPException(status_code=400, detail="All audience members (100%) must vote first.")

    aud_host = sum(1 for v in aud_votes.values() if v == "host")
    aud_player = sum(1 for v in aud_votes.values() if v == "player")
    if aud_host == aud_player:
        raise HTTPException(status_code=400, detail="Audience also tied! Let ScoreSync's Fate Coin decide.")

    target_id = dispute["target_player_id"]
    if aud_host > aud_player:
        # Tie-breaker: apply edited score WITHOUT penalty
        target_round = next((r for r in game.rounds if r.round_number == dispute["round_number"]), None)
        if target_round:
            old_scores = dict(target_round.scores)
            target_round.scores[target_id] = round(float(dispute["new_score"]), 2)
            game.audit_history.append(AuditEditModel(
                round_number=dispute["round_number"],
                edited_by=game.host_id,
                old_scores=old_scores,
                new_scores=dict(target_round.scores),
            ))
        outcome = "tiebreak_host"
    else:
        outcome = "tiebreak_player"

    game.pending_edit_dispute = None
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "EDIT_DISPUTE_RESOLVED",
        game_res,
        meta={"outcome": outcome, "target_player_id": target_id},
    )
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-start-coin")
async def start_edit_coin_toss(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute or dispute.get("status") not in ("awaiting_room_vote", "awaiting_audience_tiebreak"):
        raise HTTPException(status_code=400, detail="No tied dispute ready for coin toss.")

    dispute["status"] = "coin_toss_ready"
    dispute["coin_result"] = None
    dispute["coin_started_at"] = None
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"pending_edit_dispute": dispute, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "EDIT_COIN_READY", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-toss-coin")
async def toss_edit_coin(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute or dispute.get("status") != "coin_toss_ready":
        raise HTTPException(status_code=400, detail="Coin toss is not ready.")

    # Unbiased 50/50 cryptographic coin flip
    result = secrets.choice(["host", "player"])
    dispute["status"] = "coin_tossing"
    dispute["coin_result"] = result
    dispute["coin_started_at"] = datetime.utcnow().isoformat() + "Z"
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"pending_edit_dispute": dispute, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "EDIT_COIN_TOSSING", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/edit-apply-coin")
async def apply_edit_coin(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    dispute = game.pending_edit_dispute
    if not dispute or dispute.get("status") != "coin_tossing" or dispute.get("coin_result") not in ("host", "player"):
        raise HTTPException(status_code=400, detail="Coin has not been tossed yet.")

    target_id = dispute["target_player_id"]
    if dispute["coin_result"] == "host":
        # Coin landed on Host -> apply edited score WITHOUT penalty
        target_round = next((r for r in game.rounds if r.round_number == dispute["round_number"]), None)
        if target_round:
            old_scores = dict(target_round.scores)
            target_round.scores[target_id] = round(float(dispute["new_score"]), 2)
            game.audit_history.append(AuditEditModel(
                round_number=dispute["round_number"],
                edited_by=game.host_id,
                old_scores=old_scores,
                new_scores=dict(target_round.scores),
            ))
        outcome = "tiebreak_host"
    else:
        outcome = "tiebreak_player"

    game.pending_edit_dispute = None
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "EDIT_DISPUTE_RESOLVED",
        game_res,
        meta={"outcome": outcome, "target_player_id": target_id},
    )
    return game_res


# ----------------- Watchdog: Challenge Cheating Host (Live & History) -----------------

@app.post("/api/games/{game_id}/rounds/challenge-host")
async def challenge_host_live(
    game_id: str,
    req: ChallengeHostRequest,
    x_host_token: Optional[str] = Header(None),
):
    """Players can flag/challenge the Host's live round score; 2 flags (or 1 in 2-player game) opens a Room Vote."""
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    if game.score_entry_mode != "player" or not game.active_round_entry:
        raise HTTPException(status_code=400, detail="No active round entry to challenge.")
    if game.pending_host_challenge:
        raise HTTPException(status_code=400, detail="A Host challenge vote is already active.")

    challenger = _resolve_acting_player(game, req.player_id, req.device_token, x_host_token)
    if not challenger or challenger.id == game.host_id:
        raise HTTPException(status_code=403, detail="Only non-host players can challenge the Host.")

    submissions = game.active_round_entry.get("submissions", {})
    host_sub = submissions.get(game.host_id)
    if not host_sub:
        raise HTTPException(status_code=400, detail="Host has not entered a score yet.")

    challenges = game.active_round_entry.setdefault("host_challenges", [])
    if challenger.id not in challenges:
        challenges.append(challenger.id)

    needed = 1 if len(game.players) <= 2 else 2
    if len(challenges) >= needed:
        host_sub["status"] = "challenged"
        game.pending_host_challenge = {
            "id": secrets.token_hex(4),
            "type": "live_round",
            "round_number": game.active_round_entry["round_number"],
            "host_score": float(host_sub["raw_score"]),
            "challengers": list(challenges),
            "votes": {},
            "status": "awaiting_room_vote",
            "created_at": datetime.utcnow().isoformat() + "Z",
        }
        game.last_activity_at = datetime.utcnow().isoformat()
        await db.games.update_one(
            {"id": game.id},
            {"$set": {
                "active_round_entry": game.active_round_entry,
                "pending_host_challenge": game.pending_host_challenge,
                "last_activity_at": game.last_activity_at,
            }}
        )
        game_res = serialize_public_game(game)
        await manager.broadcast_game_update(game.id, "HOST_CHALLENGE_STARTED", game_res)
        return game_res

    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"active_round_entry": game.active_round_entry, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "ROUND_SUBMISSION_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/{round_number}/challenge-host-history")
async def challenge_host_history(
    game_id: str,
    round_number: int,
    req: ChallengeHostHistoryRequest,
    x_host_token: Optional[str] = Header(None),
):
    """Any player can challenge the Host's past round score in History and propose the honest score."""
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    if game.score_entry_mode != "player":
        raise HTTPException(status_code=400, detail="Host challenge is only available in Each Player Enters mode.")
    if game.pending_host_challenge or game.pending_edit_dispute:
        raise HTTPException(status_code=400, detail="Another dispute vote is already active.")

    challenger = _resolve_acting_player(game, req.player_id, req.device_token, x_host_token)
    if not challenger or challenger.id == game.host_id:
        raise HTTPException(status_code=403, detail="Only non-host players can challenge the Host.")

    target_round = next((r for r in game.rounds if r.round_number == round_number), None)
    if not target_round:
        raise HTTPException(status_code=404, detail="Round not found.")

    old_host_score = float(target_round.scores.get(game.host_id, 0.0))
    game.pending_host_challenge = {
        "id": secrets.token_hex(4),
        "type": "history_round",
        "round_number": round_number,
        "host_score": old_host_score,
        "proposed_score": float(req.proposed_score),
        "challenger_name": challenger.name,
        "challengers": [challenger.id],
        "votes": {},
        "status": "awaiting_room_vote",
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"pending_host_challenge": game.pending_host_challenge, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "HOST_CHALLENGE_STARTED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/host-challenge-vote")
async def vote_host_challenge(
    game_id: str,
    req: HostChallengeVoteRequest,
    x_host_token: Optional[str] = Header(None),
):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    challenge = game.pending_host_challenge
    if not challenge or challenge.get("status") != "awaiting_room_vote":
        raise HTTPException(status_code=400, detail="No active Host challenge vote right now.")

    voter = _resolve_acting_player(game, req.player_id, req.device_token, x_host_token)
    if not voter or voter.id == game.host_id:
        raise HTTPException(status_code=403, detail="Host cannot vote on their own challenge.")

    votes = challenge.setdefault("votes", {})
    votes[voter.id] = req.support
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one(
        {"id": game.id},
        {"$set": {"pending_host_challenge": challenge, "last_activity_at": game.last_activity_at}}
    )
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(game.id, "HOST_CHALLENGE_VOTE_UPDATED", game_res)
    return game_res


@app.post("/api/games/{game_id}/rounds/host-challenge-finalize")
async def finalize_host_challenge(game_id: str):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if not game_dict:
        raise HTTPException(status_code=404, detail="Game not found")
    game = GameModel(**game_dict)
    challenge = game.pending_host_challenge
    if not challenge or challenge.get("status") != "awaiting_room_vote":
        raise HTTPException(status_code=400, detail="No active Host challenge vote to finalize.")

    votes = challenge.get("votes", {})
    eligible_ids = [p.id for p in game.players if p.id != game.host_id]
    eligible_count = len(eligible_ids)
    voted_count = sum(1 for pid in votes if pid in eligible_ids)
    if eligible_count > 0 and voted_count < eligible_count:
        raise HTTPException(status_code=400, detail="All eligible players (100%) must vote before finalizing.")

    challengers_votes = sum(1 for pid, v in votes.items() if pid in eligible_ids and v == "challengers")
    host_votes = sum(1 for pid, v in votes.items() if pid in eligible_ids and v == "host")
    total_cast = challengers_votes + host_votes

    if total_cast > 0 and challengers_votes > total_cast / 2:
        host_player = next((p for p in game.players if p.id == game.host_id), None)
        penalty = 0.0
        if host_player:
            host_player.cheated_count += 1
            penalty = compute_player_penalty(game, host_player)

        if challenge.get("type") == "live_round" and game.active_round_entry:
            host_sub = game.active_round_entry.get("submissions", {}).get(game.host_id)
            if host_sub:
                host_sub["status"] = "declined"
        elif challenge.get("type") == "history_round":
            proposed = float(challenge.get("proposed_score", 0.0))
            final_score = (proposed - penalty) if game.scoring_rule == "highest_wins" else (proposed + penalty)
            target_round = next((r for r in game.rounds if r.round_number == challenge["round_number"]), None)
            if target_round:
                old_scores = dict(target_round.scores)
                target_round.scores[game.host_id] = round(final_score, 2)
                game.audit_history.append(AuditEditModel(
                    round_number=challenge["round_number"],
                    edited_by="room_watchdog",
                    old_scores=old_scores,
                    new_scores=dict(target_round.scores),
                ))

        game.pending_host_challenge = None
        game.last_activity_at = datetime.utcnow().isoformat()
        await db.games.update_one({"id": game.id}, {"$set": game.dict()})
        game_res = serialize_public_game(game)
        await manager.broadcast_game_update(
            game.id,
            "HOST_CHALLENGE_RESOLVED",
            game_res,
            meta={
                "outcome": "challengers_won",
                "target_player_id": game.host_id,
                "taunt": "🚨 Caught! Even the Host faces the penalty for cheating!"
            },
        )
        return game_res

    # Otherwise Host cleared -> restore live_round status if needed
    if challenge.get("type") == "live_round" and game.active_round_entry:
        host_sub = game.active_round_entry.get("submissions", {}).get(game.host_id)
        if host_sub and host_sub.get("status") == "challenged":
            host_sub["status"] = "approved"

    game.pending_host_challenge = None
    game.last_activity_at = datetime.utcnow().isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "HOST_CHALLENGE_RESOLVED",
        game_res,
        meta={"outcome": "host_won", "target_player_id": game.host_id},
    )
    return game_res

@app.post("/api/games/{game_id}/toggle-pause")
async def toggle_pause_game(game_id: str, x_host_token: Optional[str] = Header(None)):
    """Host pauses or resumes the match, freezing both total match timer and current round timer."""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    game = GameModel(**game_dict)
    if game.status != "in_progress":
        raise HTTPException(status_code=400, detail="Only an in-progress match can be paused.")

    now_dt = datetime.utcnow()
    if not game.is_paused:
        game.is_paused = True
        game.paused_at = now_dt.isoformat() + "Z"
    else:
        paused_dt = _parse_utc(game.paused_at)
        if paused_dt:
            delta = max(0, int((now_dt - paused_dt).total_seconds()))
            game.total_paused_seconds = int(game.total_paused_seconds or 0) + delta
            game.round_paused_seconds = int(game.round_paused_seconds or 0) + delta
        game.is_paused = False
        game.paused_at = None

    game.last_activity_at = now_dt.isoformat()
    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    game_res = serialize_public_game(game)
    await manager.broadcast_game_update(
        game.id,
        "GAME_PAUSE_TOGGLED",
        game_res,
        meta={"is_paused": game.is_paused},
    )
    return game_res


@app.post("/api/games/{game_id}/complete")
async def complete_game(game_id: str, x_host_token: Optional[str] = Header(None)):
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()

    game = GameModel(**game_dict)
    if game.is_paused:
        raise HTTPException(status_code=400, detail="Match is paused! Resume before ending the match.")
    game.status = "completed"
    game.completed_at = datetime.utcnow().isoformat() + "Z"
    game.last_activity_at = datetime.utcnow().isoformat()

    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    await _archive_game_for_analytics(db, game.dict())

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)

    await manager.broadcast_game_update(game.id, "GAME_COMPLETED", game_res)
    return game_res

@app.post("/api/games/{game_id}/play-again")
async def play_again(game_id: str, x_host_token: Optional[str] = Header(None)):
    """Reverts game back to waiting room, clears rounds, retains only the host and currently active connected players"""
    game_dict = await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()

    game = GameModel(**game_dict)
    game.status = "waiting"
    game.rounds = []
    game.started_at = None
    game.current_round_started_at = None
    game.is_paused = False
    game.paused_at = None
    game.total_paused_seconds = 0
    game.round_paused_seconds = 0
    game.completed_at = None
    game.audit_history = []
    game.active_round_entry = None
    game.pending_edit_dispute = None
    game.penalty_voting_open = False
    game.penalty_config = PenaltyConfigModel()
    game.last_activity_at = datetime.utcnow().isoformat()

    # Retain all players for the fresh match, resetting their starting round to 1 and cheat counter
    for p in game.players:
        p.joined_at_round = 1
        p.connected = True
        p.cheated_count = 0

    await db.games.update_one({"id": game.id}, {"$set": game.dict()})
    await _archive_game_for_analytics(db, game.dict())

    game_res = game.dict()
    del game_res["host_token"]
    game_res["leaderboard"] = calculate_leaderboard(game)
    game_res["spectator_count"] = len(game.spectators)

    # Broadcast to all connected devices to revert to waiting room
    await manager.broadcast_game_update(game.id, "GAME_RESET_TO_LOBBY", game_res)
    return game_res

@app.post("/api/games/{game_id}/reset")
async def reset_current_game(game_id: str, x_host_token: Optional[str] = Header(None)):
    """Start New Game / Home deletes only the current game as per specification"""
    await verify_host_token(game_id.upper(), x_host_token)
    db = get_database()
    await db.games.delete_one({"id": game_id.upper()})
    
    # Broadcast to all players that the game has ended and connection closed
    await manager.broadcast_game_update(game_id.upper(), "GAME_TERMINATED", {"id": game_id.upper()})
    return {"status": "deleted", "game_id": game_id.upper()}

# ----------------- Feedback & Public Maintenance APIs -----------------

@app.post("/api/feedback")
async def submit_feedback(req: CreateFeedbackRequest, request: Request):
    """Public endpoint for players and hosts to submit app feedback/bug reports"""
    maint = await get_public_maintenance_status()
    if maint.get("disable_feedback") or maint.get("master_shutdown"):
        raise HTTPException(
            status_code=503,
            detail=maint.get("message") or "Feedback and problem reports are temporarily paused for maintenance."
        )

    category = req.category if req.category in ["bug", "suggestion", "general"] else "general"
    clean_name = (req.player_name or "").strip()[:40]
    if category == "bug" and not clean_name:
        raise HTTPException(status_code=400, detail="Name is required when reporting a problem.")

    db = get_database()
    feedback_id = secrets.token_hex(6)
    feedback_doc = {
        "id": feedback_id,
        "rating": max(1, min(5, req.rating)),
        "category": category,
        "message": req.message.strip(),
        "player_name": clean_name or "Anonymous",
        "email": (req.email or "").strip()[:100] or None,
        "phone": (req.phone or "").strip()[:30] or None,
        "game_id": req.game_id.upper() if req.game_id else None,
        "status": "new",
        "created_at": datetime.utcnow().isoformat(),
        "user_agent": request.headers.get("user-agent", "")[:120]
    }
    await db.feedbacks.insert_one(feedback_doc)
    return {"status": "success", "id": feedback_id, "message": "Thank you for your feedback!"}


# ----------------- Persistent 90-Day Announcements APIs -----------------

async def _prune_and_list_announcements():
    db = get_database()
    now_iso = datetime.utcnow().isoformat()
    # Remove any expired announcements (> 90 days old)
    await db.announcements.delete_many({"expires_at": {"$lte": now_iso}})
    cursor = db.announcements.find(
        {"expires_at": {"$gt": now_iso}},
        {"_id": 0, "expires_at_dt": 0}
    ).sort("created_at", -1)
    return await cursor.to_list(length=100)


@app.get("/api/announcements")
async def get_public_announcements():
    """Returns active announcements (auto-expires after 90 days)"""
    return await _prune_and_list_announcements()

def _parse_utc(dt_str: Optional[str]) -> Optional[datetime]:
    if not dt_str:
        return None
    try:
        from datetime import timezone
        clean = dt_str.strip()
        if clean.endswith("Z"):
            clean = clean[:-1] + "+00:00"
        dt = datetime.fromisoformat(clean)
        if dt.tzinfo is not None:
            dt = dt.astimezone(timezone.utc).replace(tzinfo=None)
        return dt
    except Exception:
        return None


@app.get("/api/maintenance/status")
async def get_public_maintenance_status():
    """Returns current maintenance state for main app lockdown & countdown banners"""
    db = get_database()
    cfg = await db.system_config.find_one({"key": "maintenance"})
    if not cfg:
        return {
            "is_active": False,
            "disable_games": False,
            "disable_feedback": False,
            "master_shutdown": False,
            "raw_disable_games": False,
            "raw_disable_feedback": False,
            "raw_master_shutdown": False,
            "message": "ScoreSync is currently undergoing scheduled maintenance. Please check back shortly!",
            "scheduled_message": "ScoreSync has upcoming scheduled maintenance. Please plan ahead!",
            "scheduled_start": None,
            "scheduled_end": None
        }

    now_dt = datetime.utcnow()
    raw_master = bool(cfg.get("master_shutdown", False))
    raw_games = bool(cfg.get("disable_games", cfg.get("is_active", False)))
    raw_feedback = bool(cfg.get("disable_feedback", False))

    start = cfg.get("scheduled_start")
    end = cfg.get("scheduled_end")

    # Auto-activate when current UTC time is inside [scheduled_start, scheduled_end]
    schedule_active = False
    start_dt = _parse_utc(start)
    end_dt = _parse_utc(end)
    if start_dt and end_dt and start_dt <= now_dt <= end_dt:
        schedule_active = True
    elif start_dt and not end_dt and now_dt >= start_dt:
        schedule_active = True

    effective_games = raw_games or raw_master or schedule_active
    effective_feedback = raw_feedback or raw_master
    effective_active = effective_games or raw_master

    return {
        "is_active": effective_active,
        "disable_games": effective_games,
        "disable_feedback": effective_feedback,
        "master_shutdown": raw_master,
        "raw_disable_games": raw_games,
        "raw_disable_feedback": raw_feedback,
        "raw_master_shutdown": raw_master,
        "message": cfg.get("message", "ScoreSync is undergoing scheduled maintenance."),
        "scheduled_message": cfg.get("scheduled_message", "ScoreSync has upcoming scheduled maintenance. Please plan ahead!"),
        "scheduled_start": start,
        "scheduled_end": end
    }

# ----------------- Admin Security & Authentication -----------------

DEFAULT_ADMIN_EMAIL = "sumit.s.gaikwad28@gmail.com"
DEFAULT_ADMIN_PASSWORD_HASH = "pbkdf2_sha256:600000:cc0d2c6ddce7c305b47ab0e82c59c75e:56456ebc07839a371380e996ce735f5e96a7cd6f6c69141975225afe713a894f"
SESSION_TTL_HOURS = 24
failed_login_tracker: Dict[str, Dict[str, any]] = {}


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 600000)
    return f"pbkdf2_sha256:600000:{salt.hex()}:{digest.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algo, iter_str, salt_hex, hash_hex = stored_hash.split(":")
        if algo != "pbkdf2_sha256":
            return False
        iterations = int(iter_str)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
        candidate = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)
        return hmac.compare_digest(candidate, expected)
    except Exception:
        return False


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


async def ensure_admin_user():
    """Seeds the primary admin user (hashed password) in MongoDB if admin_users is empty."""
    db = get_database()
    existing_count = await db.admin_users.count_documents({})
    if existing_count == 0:
        await db.admin_users.insert_one({
            "email": DEFAULT_ADMIN_EMAIL.lower(),
            "password_hash": DEFAULT_ADMIN_PASSWORD_HASH,
            "role": "superadmin",
            "created_at": datetime.utcnow().isoformat()
        })


@app.on_event("startup")
async def startup_seed_admin():
    try:
        await ensure_admin_user()
        db = get_database()
        # Automatically expire & delete announcements after 90 days via MongoDB TTL index
        await db.announcements.create_index("expires_at_dt", expireAfterSeconds=0)
    except Exception:
        pass


def get_client_ip(request: Request) -> str:
    cf_ip = request.headers.get("cf-connecting-ip")
    if cf_ip:
        return cf_ip.strip()
    xff = request.headers.get("x-forwarded-for")
    if xff:
        return xff.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def check_ip_lockout(ip: str):
    record = failed_login_tracker.get(ip)
    if record:
        locked_until = record.get("locked_until")
        if locked_until and datetime.utcnow() < locked_until:
            wait_seconds = int((locked_until - datetime.utcnow()).total_seconds())
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many failed login attempts. Locked out for {wait_seconds} more seconds."
            )

def record_failed_login(ip: str):
    now = datetime.utcnow()
    record = failed_login_tracker.get(ip, {"count": 0, "first_failed": now, "locked_until": None})
    # Reset if last failed attempt was over 15 minutes ago
    if (now - record["first_failed"]).total_seconds() > 900:
        record = {"count": 0, "first_failed": now, "locked_until": None}

    record["count"] += 1
    if record["count"] >= 5:
        record["locked_until"] = now + timedelta(minutes=15)
    failed_login_tracker[ip] = record

def reset_failed_login(ip: str):
    if ip in failed_login_tracker:
        del failed_login_tracker[ip]


def _extract_bearer_token(authorization: Optional[str], x_admin_token: Optional[str]) -> Optional[str]:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip()
    if x_admin_token:
        return x_admin_token.strip()
    return None


async def verify_admin(
    authorization: Optional[str] = Header(None),
    x_admin_token: Optional[str] = Header(None),
):
    token = _extract_bearer_token(authorization, x_admin_token)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please log in."
        )

    db = get_database()
    token_hash = hash_token(token)
    session = await db.admin_sessions.find_one({"token_hash": token_hash})
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or revoked session. Please log in again."
        )

    expires_at_str = session.get("expires_at")
    try:
        expires_at = datetime.fromisoformat(expires_at_str)
    except Exception:
        expires_at = datetime.min

    if datetime.utcnow() >= expires_at:
        await db.admin_sessions.delete_one({"_id": session["_id"]})
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please log in again."
        )

    return session.get("email")


@app.get("/api/admin/verify")
async def verify_admin_session(admin_email: str = Depends(verify_admin)):
    """Verifies active admin session token against MongoDB"""
    return {"valid": True, "email": admin_email}


@app.post("/api/admin/login")
async def admin_login(payload: dict, request: Request):
    """Admin portal login using email + hashed password stored in MongoDB"""
    client_ip = get_client_ip(request)
    check_ip_lockout(client_ip)

    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password are required")

    await ensure_admin_user()
    db = get_database()
    user = await db.admin_users.find_one({"email": email})

    if not user or not verify_password(password, user.get("password_hash", "")):
        record_failed_login(client_ip)
        await db.admin_audit_logs.insert_one({
            "id": secrets.token_hex(6),
            "action": "failed_login",
            "details": {"email": email, "reason": "Invalid email or password"},
            "ip_address": client_ip,
            "timestamp": datetime.utcnow().isoformat()
        })
        raise HTTPException(status_code=401, detail="Invalid email or password")

    reset_failed_login(client_ip)
    session_token = secrets.token_urlsafe(32)
    now = datetime.utcnow()
    expires_at = now + timedelta(hours=SESSION_TTL_HOURS)

    await db.admin_sessions.insert_one({
        "token_hash": hash_token(session_token),
        "email": user["email"],
        "ip_address": client_ip,
        "created_at": now.isoformat(),
        "expires_at": expires_at.isoformat()
    })

    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "admin_login",
        "details": {"email": user["email"], "status": "authenticated"},
        "ip_address": client_ip,
        "timestamp": now.isoformat()
    })
    return {
        "success": True,
        "token": session_token,
        "email": user["email"],
        "expires_at": expires_at.isoformat(),
        "message": "Authentication successful"
    }


@app.post("/api/admin/logout")
async def admin_logout(
    request: Request,
    authorization: Optional[str] = Header(None),
    x_admin_token: Optional[str] = Header(None),
):
    """Revokes active admin session token in MongoDB"""
    token = _extract_bearer_token(authorization, x_admin_token)
    if token:
        db = get_database()
        token_hash = hash_token(token)
        session = await db.admin_sessions.find_one_and_delete({"token_hash": token_hash})
        if session:
            client_ip = get_client_ip(request)
            await db.admin_audit_logs.insert_one({
                "id": secrets.token_hex(6),
                "action": "admin_logout",
                "details": {"email": session.get("email")},
                "ip_address": client_ip,
                "timestamp": datetime.utcnow().isoformat()
            })
    return {"success": True, "message": "Logged out"}


def validate_password_strength(password: str) -> Optional[str]:
    if len(password) < 8:
        return "Password must be at least 8 characters long."
    if not any(c.isupper() for c in password) or not any(c.islower() for c in password):
        return "Password must contain both uppercase and lowercase letters."
    if sum(1 for c in password if c.isdigit()) < 2:
        return "Password must contain at least 2 numbers."
    if not any(not c.isalnum() for c in password):
        return "Password must contain at least 1 special character."
    return None


@app.post("/api/admin/change-password")
async def admin_change_password(
    req: ChangePasswordRequest,
    request: Request,
    admin_email: str = Depends(verify_admin),
):
    """Changes admin password after verifying old password, enforcing complexity, and revoking all sessions"""
    client_ip = get_client_ip(request)
    check_ip_lockout(client_ip)

    db = get_database()
    user = await db.admin_users.find_one({"email": admin_email})
    if not user or not verify_password(req.old_password, user.get("password_hash", "")):
        record_failed_login(client_ip)
        await db.admin_audit_logs.insert_one({
            "id": secrets.token_hex(6),
            "action": "failed_password_change",
            "details": {"email": admin_email, "reason": "Incorrect old password"},
            "ip_address": client_ip,
            "timestamp": datetime.utcnow().isoformat()
        })
        raise HTTPException(status_code=400, detail="Current (old) password is incorrect.")

    if req.new_password == req.old_password:
        raise HTTPException(status_code=400, detail="New password must be different from your current password.")

    strength_error = validate_password_strength(req.new_password)
    if strength_error:
        raise HTTPException(status_code=400, detail=strength_error)

    reset_failed_login(client_ip)
    now_iso = datetime.utcnow().isoformat()
    new_hash = hash_password(req.new_password)

    await db.admin_users.update_one(
        {"email": admin_email},
        {"$set": {"password_hash": new_hash, "updated_at": now_iso}}
    )
    # Invalidate all active sessions for security
    await db.admin_sessions.delete_many({"email": admin_email})

    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "password_changed",
        "details": {"email": admin_email, "sessions_revoked": True},
        "ip_address": client_ip,
        "timestamp": now_iso
    })

    return {
        "success": True,
        "message": "Password updated successfully. Please log in with your new password."
    }

# ----------------- Admin Real-Time Database & Storage Metrics -----------------

@app.get("/api/admin/system/metrics", dependencies=[Depends(verify_admin)])
async def get_system_metrics():
    """Returns actual real storage stats from MongoDB Atlas engine and live server devices"""
    db = get_database()
    
    # 1. Real latency measurement via direct ping roundtrip to MongoDB cluster
    t0 = time.time()
    await db.command("ping")
    db_latency_ms = round((time.time() - t0) * 1000, 1)

    # 2. Real database storage statistics directly from MongoDB dbstats
    try:
        db_stats = await db.command("dbstats")
        data_size = db_stats.get("dataSize", 0)
        storage_size = db_stats.get("storageSize", 0)
        index_size = db_stats.get("indexSize", 0)
        objects_count = db_stats.get("objects", 0)
        collections_count = db_stats.get("collections", 0)
    except Exception:
        data_size = 0
        storage_size = 0
        index_size = 0
        objects_count = 0
        collections_count = 0

    max_free_tier_bytes = 512 * 1024 * 1024  # 512 MB MongoDB Atlas Free Quota
    storage_percent = round((storage_size / max_free_tier_bytes) * 100, 2) if max_free_tier_bytes else 0

    # 3. Real connected devices across all rooms (Hosts + Players + Audience)
    total_connected_devices = sum(len(conns) for conns in manager.active_rooms.values())
    active_rooms_count = len(manager.active_rooms)

    # 3b. Live website visitors (even 1s on site, heartbeat within last 35s)
    live_cutoff = (datetime.utcnow() - timedelta(seconds=35)).isoformat()
    live_visitors_count = await db.live_presence.count_documents({
        "is_live": True,
        "last_seen_at": {"$gte": live_cutoff}
    })
    testing_mode_state = await _get_testing_mode_state(db)
    testing_mode_enabled = testing_mode_state["enabled"]

    # 4. Total games and feedbacks in DB
    total_games_count = await db.games.count_documents({})
    active_db_games = await db.games.count_documents({"status": {"$in": ["waiting", "in_progress"]}})
    total_feedbacks_count = await db.feedbacks.count_documents({})
    new_feedbacks_count = await db.feedbacks.count_documents({"status": "new"})

    return {
        "db_latency_ms": db_latency_ms,
        "storage": {
            "data_size_bytes": data_size,
            "storage_size_bytes": storage_size,
            "index_size_bytes": index_size,
            "total_used_bytes": storage_size + index_size,
            "max_quota_bytes": max_free_tier_bytes,
            "usage_percent": storage_percent,
            "objects_count": objects_count,
            "collections_count": collections_count
        },
        "live": {
            "connected_devices": total_connected_devices,
            "live_visitors": live_visitors_count,
            "testing_mode": testing_mode_enabled,
            "testing_mode_auto_off_at": testing_mode_state["auto_off_at"],
            "active_rooms_with_connections": active_rooms_count,
            "active_db_games": active_db_games,
            "total_games_all_time": total_games_count
        },
        "feedback": {
            "total_count": total_feedbacks_count,
            "new_count": new_feedbacks_count
        },
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }

# ----------------- Voluntary Support ("Buy Me a Coffee" via Cashfree PG v2023-08-01) -----------------

CASHFREE_APP_ID = os.getenv("CASHFREE_APP_ID", "").strip()
CASHFREE_SECRET_KEY = os.getenv("CASHFREE_SECRET_KEY", "").strip()
CASHFREE_ENV = os.getenv("CASHFREE_ENV", "PRODUCTION").strip().upper()
CASHFREE_API_VERSION = "2023-08-01"


def _cashfree_base_url() -> str:
    return "https://sandbox.cashfree.com/pg" if CASHFREE_ENV == "SANDBOX" else "https://api.cashfree.com/pg"


class CreateTipOrderRequest(BaseModel):
    amount_inr: float
    customer_phone: str
    supporter_name: Optional[str] = None
    return_url: Optional[str] = None


class VerifyTipPaymentRequest(BaseModel):
    order_id: str
    supporter_name: Optional[str] = None


def _cashfree_request_sync(method: str, path: str, payload: Optional[dict] = None) -> dict:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(
        f"{_cashfree_base_url()}{path}",
        data=data,
        method=method,
        headers={
            "x-client-id": CASHFREE_APP_ID,
            "x-client-secret": CASHFREE_SECRET_KEY,
            "x-api-version": CASHFREE_API_VERSION,
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        raw = resp.read().decode("utf-8")
        return json.loads(raw) if raw else {}


def _estimate_cashfree_fees(amount_inr: float, payment_method: str) -> tuple[float, float, float]:
    """Returns (estimated_platform_fee, estimated_gst, estimated_in_pocket)."""
    pm = (payment_method or "").upper()
    if "UPI" in pm:
        if amount_inr <= 2000:
            fee = 0.0
            gst = 0.0
        else:
            fee = round(min(300.0, amount_inr * 0.004), 2)
            gst = round(fee * 0.18, 2)
    else:
        fee = round(amount_inr * 0.0195, 2)
        gst = round(fee * 0.18, 2)
    in_pocket = round(max(0.0, amount_inr - fee - gst), 2)
    return fee, gst, in_pocket


def _extract_cashfree_payment_meta(payments_resp) -> dict:
    payments = payments_resp if isinstance(payments_resp, list) else []
    selected = next((p for p in payments if str(p.get("payment_status", "")).upper() == "SUCCESS"), None)
    if not selected and payments:
        selected = payments[0]
    if not selected:
        return {"payment_method": "Unknown", "cf_payment_id": None, "bank_reference": None, "upi_id": None, "payer_name": None}

    pm_obj = selected.get("payment_method") or {}
    pm_label = "Unknown"
    upi_id = None
    payer_name = None

    if isinstance(pm_obj, dict):
        if "upi" in pm_obj and isinstance(pm_obj["upi"], dict):
            pm_label = "UPI"
            upi_id = pm_obj["upi"].get("upi_id")
            payer_name = pm_obj["upi"].get("payer_name") or pm_obj["upi"].get("upi_payer_name")
        elif "card" in pm_obj and isinstance(pm_obj["card"], dict):
            card_type = str(pm_obj["card"].get("card_type") or "").replace("_", " ").title()
            pm_label = f"Card ({card_type})" if card_type else "Card"
            payer_name = pm_obj["card"].get("card_holder_name")
        elif "netbanking" in pm_obj:
            pm_label = "NetBanking"
        elif "app" in pm_obj:
            pm_label = "Wallet"
        elif pm_obj:
            pm_label = str(next(iter(pm_obj.keys()))).replace("_", " ").title()
    elif isinstance(pm_obj, str):
        pm_label = pm_obj

    if not payer_name:
        payer_name = selected.get("payer_name") or selected.get("payment_payer_name")

    return {
        "payment_method": pm_label,
        "cf_payment_id": str(selected.get("cf_payment_id")) if selected.get("cf_payment_id") is not None else None,
        "bank_reference": selected.get("bank_reference"),
        "upi_id": upi_id,
        "payer_name": (str(payer_name).strip()[:60] if payer_name else None),
    }


def _clean_cf_value(val) -> Optional[str]:
    """Returns a stripped string if val is a genuine non-empty value, else None."""
    if val is None:
        return None
    s = str(val).strip()
    if not s or s.lower() in ("null", "none", "n/a", "na", "0", "-"):
        return None
    return s


async def _fetch_cashfree_settlement_batch_map(cf_settlement_ids: list[str]) -> dict[str, dict]:
    """Optional batch lookup via POST /settlements to get real live status (e.g. PENDING_WITH_BANK,
    INITIATED, SUCCESS, FAILED), status_description, settlement_initiated_on, and settlement_utr.
    Never raises — returns empty dict on any error so /orders/{order_id}/settlements remains primary.
    """
    unique_ids = [sid for sid in dict.fromkeys(cf_settlement_ids) if sid]
    if not unique_ids or not CASHFREE_APP_ID or not CASHFREE_SECRET_KEY:
        return {}
    try:
        resp = await asyncio.to_thread(
            _cashfree_request_sync,
            "POST",
            "/settlements",
            {
                "pagination": {"limit": min(50, max(10, len(unique_ids)))},
                "filters": {"cf_settlement_ids": unique_ids},
            },
        )
    except Exception:
        return {}

    items = resp.get("data") if isinstance(resp, dict) else (resp if isinstance(resp, list) else [])
    if not isinstance(items, list):
        return {}
    out: dict[str, dict] = {}
    for row in items:
        if not isinstance(row, dict):
            continue
        rid = _clean_cf_value(row.get("cf_settlement_id"))
        if rid:
            out[rid] = row
    return out


async def _try_sync_settlement_for_tip(
    db,
    tip_doc: dict,
    batch_map: Optional[dict[str, dict]] = None,
) -> tuple[bool, bool]:
    """Checks Cashfree settlement API (v2023-08-01), enriched with POST /settlements status.
    Marks Settled ONLY when bank payout is genuinely confirmed (real transfer_utr/settlement_utr or SUCCESS/SETTLED status).
    Returns (newly_settled, reverted_to_estimated).
    """
    if not CASHFREE_APP_ID or not CASHFREE_SECRET_KEY:
        return False, False
    order_id = tip_doc.get("order_id")
    if not order_id:
        return False, False

    existing_utr = _clean_cf_value(tip_doc.get("settlement_utr"))
    was_marked_settled = tip_doc.get("settlement_status") == "settled"

    try:
        settlement = await asyncio.to_thread(_cashfree_request_sync, "GET", f"/orders/{order_id}/settlements")
    except urllib.error.HTTPError as e:
        # 404 explicitly means Cashfree has no settlement record yet (normal before T+1/T+2 payout)
        if e.code == 404:
            if was_marked_settled and not existing_utr:
                await db.tips.update_one(
                    {"order_id": order_id},
                    {"$set": {
                        "settlement_status": "estimated",
                        "settled_on": None,
                        "settlement_utr": None,
                        "cf_settlement_status": "NOT_SETTLED_YET",
                    }},
                )
                return False, True
            if not was_marked_settled and tip_doc.get("cf_settlement_status") != "NOT_SETTLED_YET":
                await db.tips.update_one(
                    {"order_id": order_id},
                    {"$set": {"cf_settlement_status": "NOT_SETTLED_YET"}},
                )
        else:
            await db.tips.update_one(
                {"order_id": order_id},
                {"$set": {"cf_settlement_status": f"HTTP_{e.code}"}},
            )
        return False, False
    except Exception:
        return False, False

    if isinstance(settlement, list):
        settlement = settlement[0] if settlement else {}
    if not isinstance(settlement, dict) or not settlement:
        if was_marked_settled and not existing_utr:
            await db.tips.update_one(
                {"order_id": order_id},
                {"$set": {
                    "settlement_status": "estimated",
                    "settled_on": None,
                    "settlement_utr": None,
                    "cf_settlement_status": "EMPTY_RESPONSE",
                }},
            )
            return False, True
        return False, False

    nested_details = settlement.get("settlement_details") if isinstance(settlement.get("settlement_details"), dict) else {}
    cf_settlement_id = _clean_cf_value(
        settlement.get("cf_settlement_id")
        or nested_details.get("cf_settlement_id")
    )

    # Enrich with Cashfree POST /settlements batch record if available
    batch_row = (batch_map or {}).get(cf_settlement_id or "") if cf_settlement_id else None
    if not batch_row and cf_settlement_id and batch_map is None:
        fetched = await _fetch_cashfree_settlement_batch_map([cf_settlement_id])
        batch_row = fetched.get(cf_settlement_id)
    batch_row = batch_row if isinstance(batch_row, dict) else {}

    status_val = (
        _clean_cf_value(batch_row.get("status"))
        or _clean_cf_value(batch_row.get("settlement_status"))
        or _clean_cf_value(settlement.get("settlement_status"))
        or _clean_cf_value(settlement.get("status"))
        or _clean_cf_value(nested_details.get("status"))
        or _clean_cf_value(nested_details.get("settlement_status"))
        or ""
    ).upper()
    status_desc = _clean_cf_value(
        batch_row.get("status_description")
        or settlement.get("status_description")
        or nested_details.get("status_description")
    )
    transfer_utr = _clean_cf_value(
        batch_row.get("settlement_utr")
        or batch_row.get("transfer_utr")
        or settlement.get("transfer_utr")
        or settlement.get("settlement_utr")
        or settlement.get("utr")
        or nested_details.get("transfer_utr")
        or nested_details.get("utr")
    )
    initiated_on = _clean_cf_value(
        batch_row.get("settlement_initiated_on")
        or settlement.get("settlement_initiated_on")
        or nested_details.get("settlement_initiated_on")
    )
    # In Cashfree API v2023-08-01 the real bank transfer timestamp is `transfer_time` or `settlement_processed_on`
    real_settled_on = _clean_cf_value(
        batch_row.get("settlement_processed_on")
        or settlement.get("transfer_time")
        or settlement.get("settled_on")
        or settlement.get("settlement_time")
        or nested_details.get("transfer_time")
        or nested_details.get("settled_on")
    )
    s_amt = settlement.get("settlement_amount")
    s_fee = settlement.get("service_charge")
    s_tax = settlement.get("service_tax")

    # Parse fee/GST/net whenever Cashfree populates them (even while payout is still in progress)
    parsed_fee_fields: dict = {}
    try:
        amt = float(tip_doc.get("amount_inr", 0))
        fee_val = round(float(s_fee), 2) if s_fee is not None else float(tip_doc.get("platform_fee", 0))
        tax_val = round(float(s_tax), 2) if s_tax is not None else float(tip_doc.get("gst_amount", 0))
        net_val = round(float(s_amt), 2) if s_amt is not None else round(max(0.0, amt - fee_val - tax_val), 2)
        if s_fee is not None or s_tax is not None or s_amt is not None:
            parsed_fee_fields = {
                "platform_fee": fee_val,
                "gst_amount": tax_val,
                "in_pocket_amount": net_val,
            }
    except Exception:
        fee_val = float(tip_doc.get("platform_fee", 0))
        tax_val = float(tip_doc.get("gst_amount", 0))
        net_val = float(tip_doc.get("in_pocket_amount", 0))

    # Strict bank-settlement check: require real bank transfer_utr/settlement_utr OR explicit SUCCESS/SETTLED status.
    # Do NOT trust cf_settlement_id or settlement_amount alone, as Cashfree can populate them before payout.
    is_genuinely_settled = bool(transfer_utr) or status_val in ("SUCCESS", "SETTLED")

    if not is_genuinely_settled:
        if status_val:
            display_cf_status = status_val
        elif initiated_on or real_settled_on:
            display_cf_status = "INITIATED"
        elif cf_settlement_id:
            display_cf_status = "BATCH_CREATED"
        else:
            display_cf_status = "PENDING"

        update_fields: dict = {
            **parsed_fee_fields,
            "cf_settlement_status": display_cf_status,
            "cf_status_description": status_desc,
            "cf_settlement_id": cf_settlement_id,
            "settlement_initiated_on": initiated_on,
        }
        reverted = False
        if was_marked_settled and not existing_utr:
            update_fields["settlement_status"] = "estimated"
            update_fields["settled_on"] = None
            update_fields["settlement_utr"] = None
            reverted = True
        await db.tips.update_one({"order_id": order_id}, {"$set": update_fields})
        return False, reverted

    await db.tips.update_one(
        {"order_id": order_id},
        {"$set": {
            "platform_fee": fee_val,
            "gst_amount": tax_val,
            "in_pocket_amount": net_val,
            "settlement_status": "settled",
            "settlement_utr": transfer_utr,
            "cf_settlement_id": cf_settlement_id,
            "cf_settlement_status": status_val or "SETTLED",
            "cf_status_description": status_desc,
            "settlement_initiated_on": initiated_on,
            "settled_on": real_settled_on,
        }},
    )
    return (not was_marked_settled), False


async def _sync_pending_tip_settlements(db, limit: int = 15) -> dict:
    if not CASHFREE_APP_ID or not CASHFREE_SECRET_KEY:
        return {"synced_count": 0, "reverted_count": 0}
    # Sync pending/estimated tips AND re-verify any row marked settled without a real bank UTR
    cursor = db.tips.find({
        "$or": [
            {"settlement_status": {"$ne": "settled"}},
            {"settlement_status": "settled", "settlement_utr": {"$in": [None, ""]}},
        ]
    }).sort("created_at", -1).limit(limit)
    pending = await cursor.to_list(length=limit)

    # One shared batch lookup for any known cf_settlement_ids to get live Cashfree status
    known_batch_ids = [
        _clean_cf_value(t.get("cf_settlement_id"))
        for t in pending
        if _clean_cf_value(t.get("cf_settlement_id"))
    ]
    batch_map = await _fetch_cashfree_settlement_batch_map([bid for bid in known_batch_ids if bid])

    synced = 0
    reverted = 0
    for tip in pending:
        did_settle, did_revert = await _try_sync_settlement_for_tip(db, tip, batch_map=batch_map)
        if did_settle:
            synced += 1
        if did_revert:
            reverted += 1
    return {"synced_count": synced, "reverted_count": reverted}


@app.post("/api/payments/create-tip-order")
async def create_tip_order(req: CreateTipOrderRequest):
    if not CASHFREE_APP_ID or not CASHFREE_SECRET_KEY:
        raise HTTPException(
            status_code=503,
            detail="Cashfree is not configured yet. Please add CASHFREE_APP_ID and CASHFREE_SECRET_KEY in Render Environment Variables.",
        )
    try:
        amt = round(float(req.amount_inr), 2)
    except Exception:
        raise HTTPException(status_code=400, detail="Please enter a valid amount.")
    if amt < 1 or amt > 50000:
        raise HTTPException(status_code=400, detail="Amount must be between ₹1 and ₹50,000.")

    # Normalize & validate real 10-digit Indian mobile number (NEVER stored in MongoDB)
    raw_phone = re.sub(r"\D", "", req.customer_phone or "")
    if len(raw_phone) == 12 and raw_phone.startswith("91"):
        raw_phone = raw_phone[2:]
    if not re.fullmatch(r"[6-9]\d{9}", raw_phone):
        raise HTTPException(status_code=400, detail="Please enter a valid 10-digit Indian mobile number.")

    order_id = f"tip_{secrets.token_hex(6)}"
    clean_name = (req.supporter_name or "").strip()[:60]
    customer_id = f"sup_{secrets.token_hex(5)}"

    payload = {
        "order_id": order_id,
        "order_amount": amt,
        "order_currency": "INR",
        "customer_details": {
            "customer_id": customer_id,
            "customer_name": clean_name or "Supporter",
            "customer_phone": raw_phone,
        },
        "order_note": "Voluntary software support for ScoreSync",
        "order_meta": {
            "return_url": f"{req.return_url.rstrip('/')}?tip_order={order_id}" if req.return_url else f"https://scoresync-6lll.onrender.com/?tip_order={order_id}",
        },
        "order_tags": {
            "supporter_name": clean_name or "",
        },
    }

    try:
        order = await asyncio.to_thread(_cashfree_request_sync, "POST", "/orders", payload)
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        raise HTTPException(status_code=502, detail=f"Cashfree error: {err_body or e.reason}")
    except Exception:
        raise HTTPException(status_code=502, detail="Could not connect to Cashfree. Please try again.")

    if not order.get("payment_session_id"):
        raise HTTPException(status_code=502, detail="Cashfree did not return a payment session.")

    return {
        "order_id": order.get("order_id", order_id),
        "payment_session_id": order["payment_session_id"],
        "env": "sandbox" if CASHFREE_ENV == "SANDBOX" else "production",
        "amount_inr": amt,
    }


@app.post("/api/payments/verify-tip")
async def verify_tip_payment(req: VerifyTipPaymentRequest):
    if not CASHFREE_APP_ID or not CASHFREE_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Cashfree keys not configured.")
    order_id = (req.order_id or "").strip()
    if not order_id:
        raise HTTPException(status_code=400, detail="order_id is required.")

    try:
        order = await asyncio.to_thread(_cashfree_request_sync, "GET", f"/orders/{order_id}")
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        raise HTTPException(status_code=502, detail=f"Cashfree verification failed: {err_body or e.reason}")
    except Exception:
        raise HTTPException(status_code=502, detail="Could not verify order with Cashfree.")

    order_status = str(order.get("order_status") or "").upper()
    if order_status != "PAID":
        return {"verified": False, "order_status": order_status, "order_id": order_id}

    amt = round(float(order.get("order_amount") or 0), 2)
    payments_resp = []
    try:
        payments_resp = await asyncio.to_thread(_cashfree_request_sync, "GET", f"/orders/{order_id}/payments")
    except Exception:
        payments_resp = []
    meta = _extract_cashfree_payment_meta(payments_resp)

    order_tags = order.get("order_tags") or {}
    entered_name = (req.supporter_name or order_tags.get("supporter_name") or "").strip()[:60]
    if entered_name:
        final_name = entered_name
        name_source = "user"
    elif meta.get("payer_name"):
        final_name = meta["payer_name"]
        name_source = "cashfree"
    elif meta.get("upi_id"):
        final_name = meta["upi_id"]
        name_source = "cashfree"
    else:
        final_name = "Anonymous"
        name_source = "anonymous"

    est_fee, est_gst, est_net = _estimate_cashfree_fees(amt, meta["payment_method"])

    db = get_database()
    existing = await db.tips.find_one({"order_id": order_id})
    if not existing:
        doc = {
            "id": secrets.token_hex(6),
            "order_id": order_id,
            "cf_payment_id": meta.get("cf_payment_id"),
            "bank_reference": meta.get("bank_reference"),
            "payment_method": meta.get("payment_method", "Unknown"),
            "upi_id": meta.get("upi_id"),
            "amount_inr": amt,
            "platform_fee": est_fee,
            "gst_amount": est_gst,
            "in_pocket_amount": est_net,
            "settlement_status": "estimated",
            "settled_on": None,
            "supporter_name": final_name,
            "name_source": name_source,
            "created_at": datetime.utcnow().isoformat() + "Z",
        }
        await db.tips.insert_one(doc)
        await _try_sync_settlement_for_tip(db, doc)
    elif existing.get("settlement_status") != "settled":
        await _try_sync_settlement_for_tip(db, existing)

    return {"verified": True, "order_id": order_id, "amount_inr": amt, "supporter_name": final_name}


@app.get("/api/admin/tips", dependencies=[Depends(verify_admin)])
async def get_admin_tips():
    """Returns Support & Revenue summary cards and full transaction history (auto-syncing pending settlements)."""
    db = get_database()
    try:
        await _sync_pending_tip_settlements(db, limit=15)
    except Exception:
        pass

    cursor = db.tips.find({}, {"_id": 0}).sort("created_at", -1)
    txs = await cursor.to_list(length=500)

    total_received = round(sum(float(t.get("amount_inr", 0)) for t in txs), 2)
    total_fee = round(sum(float(t.get("platform_fee", 0)) for t in txs), 2)
    total_gst = round(sum(float(t.get("gst_amount", 0)) for t in txs), 2)
    total_in_pocket = round(sum(float(t.get("in_pocket_amount", 0)) for t in txs), 2)
    settled_count = sum(1 for t in txs if t.get("settlement_status") == "settled")

    return {
        "summary": {
            "total_received": total_received,
            "total_platform_fee": total_fee,
            "total_gst": total_gst,
            "total_in_pocket": total_in_pocket,
            "total_transactions": len(txs),
            "settled_count": settled_count,
            "estimated_count": len(txs) - settled_count,
        },
        "transactions": txs,
    }


@app.post("/api/admin/tips/sync-settlements", dependencies=[Depends(verify_admin)])
async def sync_tip_settlements():
    db = get_database()
    result = await _sync_pending_tip_settlements(db, limit=50)
    return result


# ----------------- Website Visit Tracking (1s Live Presence + >10s History) -----------------

_testing_mode_expiry_task: Optional[asyncio.Task] = None


def _utc_iso_z(dt: Optional[datetime]) -> Optional[str]:
    if not dt:
        return None
    return dt.isoformat() + "Z"


def _parse_utc_iso(iso_str: Optional[str]) -> Optional[datetime]:
    if not iso_str:
        return None
    try:
        cleaned = str(iso_str).strip()
        if cleaned.endswith("Z"):
            cleaned = cleaned[:-1]
        if "+" in cleaned:
            cleaned = cleaned.split("+", 1)[0]
        return datetime.fromisoformat(cleaned)
    except Exception:
        return None


async def _promote_active_test_data(db) -> dict:
    """When Testing Mode turns OFF (manual or timer expiry), immediately promote:
    - Any still-active game (waiting / in_progress) from is_test=True -> is_test=False
    - Any still-live qualified website visitor (>=10s during test mode) into site_visits
    """
    now_iso = datetime.utcnow().isoformat()
    live_cutoff = (datetime.utcnow() - timedelta(seconds=35)).isoformat()

    game_res = await db.games.update_many(
        {"is_test": True, "status": {"$in": ["waiting", "in_progress"]}},
        {"$set": {"is_test": False}},
    )
    promoted_games = game_res.modified_count

    live_cursor = db.live_presence.find({
        "is_live": True,
        "last_seen_at": {"$gte": live_cutoff},
        "qualified_for_history": True,
    })
    qualified_sessions = await live_cursor.to_list(length=500)
    promoted_visits = 0
    for s in qualified_sessions:
        sid = s.get("session_id")
        if not sid:
            continue
        res = await db.site_visits.update_one(
            {"session_id": sid},
            {
                "$setOnInsert": {"session_id": sid, "created_at": now_iso},
                "$set": {"last_seen_at": s.get("last_seen_at") or now_iso, "is_live": True},
            },
            upsert=True,
        )
        if res.upserted_id is not None:
            promoted_visits += 1

    return {"promoted_games": promoted_games, "promoted_visits": promoted_visits}


async def _schedule_testing_mode_expiry(auto_off_dt: datetime):
    global _testing_mode_expiry_task
    if _testing_mode_expiry_task and not _testing_mode_expiry_task.done():
        _testing_mode_expiry_task.cancel()

    delay = max(0.0, (auto_off_dt - datetime.utcnow()).total_seconds())

    async def _runner():
        try:
            await asyncio.sleep(delay)
            db = get_database()
            await _get_testing_mode_state(db)
        except asyncio.CancelledError:
            pass
        except Exception:
            pass

    _testing_mode_expiry_task = asyncio.create_task(_runner())


async def _get_testing_mode_state(db) -> dict:
    doc = await db.system_config.find_one({"id": "testing_mode"})
    if not doc or not doc.get("enabled", False):
        return {"enabled": False, "auto_off_at": None}

    raw_auto_off = doc.get("auto_off_at")
    if raw_auto_off:
        auto_off_dt = _parse_utc_iso(raw_auto_off)
        if auto_off_dt and datetime.utcnow() >= auto_off_dt:
            # Atomic transition so concurrent requests promote active test data only once
            updated = await db.system_config.find_one_and_update(
                {"id": "testing_mode", "enabled": True, "auto_off_at": raw_auto_off},
                {"$set": {"enabled": False, "auto_off_at": None, "updated_at": datetime.utcnow().isoformat()}},
            )
            if updated is not None:
                promoted = await _promote_active_test_data(db)
                await db.admin_audit_logs.insert_one({
                    "id": secrets.token_hex(6),
                    "action": "testing_mode_auto_expired",
                    "details": {
                        "expired_at": _utc_iso_z(auto_off_dt),
                        **promoted,
                    },
                    "ip_address": "system-timer",
                    "timestamp": datetime.utcnow().isoformat(),
                })
                asyncio.create_task(manager.broadcast_admin_live_snapshot())
            return {"enabled": False, "auto_off_at": None}
        return {"enabled": True, "auto_off_at": _utc_iso_z(auto_off_dt) if auto_off_dt else None}

    return {"enabled": True, "auto_off_at": None}


async def _is_testing_mode(db) -> bool:
    state = await _get_testing_mode_state(db)
    return bool(state["enabled"])


class SiteVisitRequest(BaseModel):
    session_id: str


class TestingModeRequest(BaseModel):
    enabled: bool
    duration_seconds: Optional[int] = None

@app.post("/api/analytics/visit/ping")
async def ping_live_presence(req: SiteVisitRequest):
    """Marks a device live on Website Visits Live immediately (even 1s)."""
    sid = (req.session_id or "").strip()[:80]
    if not sid:
        raise HTTPException(status_code=400, detail="session_id required")
    db = get_database()
    now_iso = datetime.utcnow().isoformat()
    await db.live_presence.update_one(
        {"session_id": sid},
        {"$set": {"session_id": sid, "last_seen_at": now_iso, "is_live": True}},
        upsert=True,
    )
    asyncio.create_task(manager.broadcast_admin_live_snapshot())
    return {"ok": True}

@app.post("/api/analytics/visit")
async def record_site_visit(req: SiteVisitRequest):
    """Records a qualified website visit in History once a visitor spends >10s actively (skipped in Testing Mode)."""
    sid = (req.session_id or "").strip()[:80]
    if not sid:
        raise HTTPException(status_code=400, detail="session_id required")
    db = get_database()
    now_iso = datetime.utcnow().isoformat()
    await db.live_presence.update_one(
        {"session_id": sid},
        {"$set": {
            "session_id": sid,
            "last_seen_at": now_iso,
            "is_live": True,
            "qualified_for_history": True,
        }},
        upsert=True,
    )
    if await _is_testing_mode(db):
        return {"ok": True, "skipped": "testing_mode"}

    await db.site_visits.update_one(
        {"session_id": sid},
        {
            "$setOnInsert": {"session_id": sid, "created_at": now_iso},
            "$set": {"last_seen_at": now_iso, "is_live": True},
        },
        upsert=True,
    )
    asyncio.create_task(manager.broadcast_admin_live_snapshot())
    return {"ok": True}

@app.post("/api/analytics/visit/heartbeat")
async def heartbeat_site_visit(req: SiteVisitRequest):
    """Keeps a visitor marked live while their tab remains open and visible."""
    sid = (req.session_id or "").strip()[:80]
    if not sid:
        return {"ok": False}
    db = get_database()
    now_iso = datetime.utcnow().isoformat()
    await db.live_presence.update_one(
        {"session_id": sid},
        {"$set": {"session_id": sid, "last_seen_at": now_iso, "is_live": True}},
        upsert=True,
    )
    return {"ok": True}

@app.post("/api/analytics/visit/leave")
async def leave_site_visit(req: SiteVisitRequest):
    """Marks a visitor offline immediately when they close/leave the browser."""
    sid = (req.session_id or "").strip()[:80]
    if not sid:
        return {"ok": False}
    db = get_database()
    await db.live_presence.update_one(
        {"session_id": sid},
        {"$set": {"is_live": False}},
    )
    await db.site_visits.update_one(
        {"session_id": sid},
        {"$set": {"is_live": False}},
    )
    asyncio.create_task(manager.broadcast_admin_live_snapshot())
    return {"ok": True}

@app.get("/api/admin/testing-mode", dependencies=[Depends(verify_admin)])
async def get_testing_mode():
    db = get_database()
    return await _get_testing_mode_state(db)


@app.get("/api/festive-theme")
async def get_public_festive_theme():
    """Returns currently active global festive theme for ScoreSync clients."""
    db = get_database()
    doc = await db.system_config.find_one({"id": "festive_theme"}, {"_id": 0})
    if not doc:
        return {"theme_id": "none", "custom_message": None, "updated_at": None}
    return {
        "theme_id": doc.get("theme_id", "none"),
        "custom_message": doc.get("custom_message"),
        "updated_at": doc.get("updated_at"),
    }


@app.get("/api/admin/festive-theme", dependencies=[Depends(verify_admin)])
async def get_admin_festive_theme():
    return await get_public_festive_theme()


@app.post("/api/admin/festive-theme", dependencies=[Depends(verify_admin)])
async def set_admin_festive_theme(req: FestiveThemeRequest, request: Request):
    db = get_database()
    now_iso = datetime.utcnow().isoformat()
    payload = {
        "id": "festive_theme",
        "theme_id": (req.theme_id or "none").strip().lower(),
        "custom_message": req.custom_message.strip() if req.custom_message and req.custom_message.strip() else None,
        "updated_at": now_iso,
    }
    await db.system_config.update_one(
        {"id": "festive_theme"},
        {"$set": payload},
        upsert=True,
    )

    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "festive_theme_updated",
        "details": {"theme_id": payload["theme_id"], "custom_message": payload["custom_message"]},
        "ip_address": client_ip,
        "timestamp": now_iso,
    })

    await manager.broadcast_global_alert("FESTIVE_THEME_UPDATED", {
        "theme_id": payload["theme_id"],
        "custom_message": payload["custom_message"],
        "updated_at": now_iso,
    })
    return {
        "theme_id": payload["theme_id"],
        "custom_message": payload["custom_message"],
        "updated_at": now_iso,
    }

@app.post("/api/admin/testing-mode", dependencies=[Depends(verify_admin)])
async def set_testing_mode(req: TestingModeRequest, request: Request):
    global _testing_mode_expiry_task
    db = get_database()
    now = datetime.utcnow()
    now_iso = now.isoformat()

    prev_state = await _get_testing_mode_state(db)
    was_enabled = prev_state["enabled"]

    auto_off_dt: Optional[datetime] = None
    auto_off_iso: Optional[str] = None
    if req.enabled and req.duration_seconds is not None and req.duration_seconds > 0:
        clamped_seconds = max(1, min(86400, int(req.duration_seconds)))
        auto_off_dt = now + timedelta(seconds=clamped_seconds)
        auto_off_iso = auto_off_dt.isoformat()

    await db.system_config.update_one(
        {"id": "testing_mode"},
        {"$set": {
            "id": "testing_mode",
            "enabled": req.enabled,
            "auto_off_at": auto_off_iso,
            "updated_at": now_iso,
        }},
        upsert=True,
    )

    if _testing_mode_expiry_task and not _testing_mode_expiry_task.done():
        _testing_mode_expiry_task.cancel()
        _testing_mode_expiry_task = None

    promoted = {"promoted_games": 0, "promoted_visits": 0}
    if req.enabled and auto_off_dt is not None:
        await _schedule_testing_mode_expiry(auto_off_dt)
    elif not req.enabled and was_enabled:
        promoted = await _promote_active_test_data(db)

    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "testing_mode_toggled",
        "details": {
            "enabled": req.enabled,
            "mode": "timer" if auto_off_dt else ("manual" if req.enabled else "off"),
            "auto_off_at": _utc_iso_z(auto_off_dt),
            **promoted,
        },
        "ip_address": client_ip,
        "timestamp": now_iso,
    })
    asyncio.create_task(manager.broadcast_admin_live_snapshot())
    return {
        "enabled": req.enabled,
        "auto_off_at": _utc_iso_z(auto_off_dt),
        **promoted,
    }


# ----------------- Admin Analytics (1h, 1w, 1m, 1y, All) -----------------

@app.get("/api/admin/analytics", dependencies=[Depends(verify_admin)])
async def get_analytics(
    time_window: Optional[str] = Query(None, regex="^(1h|24h|1w|1m|1y|all)$"),
    timeframe: Optional[str] = Query(None, regex="^(1h|24h|1w|1m|1y|all)$"),
):
    """Computes real historical data analysis for played games over specified time range"""
    window = time_window or timeframe or "1w"
    db = get_database()
    now = datetime.utcnow()

    if window == "1h":
        start_time = now - timedelta(hours=1)
    elif window == "24h":
        start_time = now - timedelta(days=1)
    elif window == "1w":
        start_time = now - timedelta(days=7)
    elif window == "1m":
        start_time = now - timedelta(days=30)
    elif window == "1y":
        start_time = now - timedelta(days=365)
    else:
        start_time = datetime(2020, 1, 1)

    start_iso = start_time.isoformat()
    live_cursor = db.games.find({
        "created_at": {"$gte": start_iso},
        "$or": [
            {"is_test": {"$ne": True}},
            {"status": {"$in": ["waiting", "in_progress"]}},
        ],
    }).sort("created_at", 1)
    live_games = await live_cursor.to_list(length=1000)

    history_cursor = db.match_history.find({"created_at": {"$gte": start_iso}, "is_test": {"$ne": True}}).sort("created_at", 1)
    archived_games = await history_cursor.to_list(length=5000)

    # Merge archived + live games (live db.games overrides archived summary if still present)
    merged_by_id: Dict[str, dict] = {}
    for g in archived_games:
        if g.get("id"):
            merged_by_id[g["id"]] = g
    for g in live_games:
        if g.get("id"):
            merged_by_id[g["id"]] = g

    games_list = sorted(merged_by_id.values(), key=lambda x: x.get("created_at", ""))

    total_games = len(games_list)
    completed_games = sum(1 for g in games_list if g.get("status") == "completed")
    in_progress_games = sum(1 for g in games_list if g.get("status") == "in_progress")
    waiting_games = sum(1 for g in games_list if g.get("status") == "waiting")

    def _p_count(g: dict) -> int:
        return g["players_count"] if "players_count" in g else len(g.get("players", []))

    def _r_count(g: dict) -> int:
        return g["rounds_count"] if "rounds_count" in g else len(g.get("rounds", []))

    def _s_count(g: dict) -> int:
        return g["spectators_count"] if "spectators_count" in g else len(g.get("spectators", []))

    total_players = sum(_p_count(g) for g in games_list)
    total_rounds = sum(_r_count(g) for g in games_list)
    total_spectators = sum(_s_count(g) for g in games_list)

    rule_counts = {"highest_wins": 0, "lowest_wins": 0}
    for g in games_list:
        rule = g.get("scoring_rule", "highest_wins")
        if rule in rule_counts:
            rule_counts[rule] += 1

    # Generate timeline buckets for charts
    timeline = []
    bucket_map: Dict[str, dict] = {}

    for g in games_list:
        c_at = g.get("created_at", "")
        if not c_at:
            continue
        try:
            dt = datetime.fromisoformat(c_at.replace("Z", "+00:00")).replace(tzinfo=None)
            if window in ["1h", "24h"]:
                key = dt.strftime("%H:00")
            elif window in ["1w", "1m"]:
                key = dt.strftime("%b %d")
            else:
                key = dt.strftime("%Y-%m")
        except Exception:
            continue

        if key not in bucket_map:
            bucket_map[key] = {"label": key, "games": 0, "players": 0, "rounds": 0}
        bucket_map[key]["games"] += 1
        bucket_map[key]["players"] += _p_count(g)
        bucket_map[key]["rounds"] += _r_count(g)

    timeline = list(bucket_map.values())

    # Website visits stored in db.site_visits (only >10s active sessions)
    visits_in_window = await db.site_visits.count_documents({"created_at": {"$gte": start_iso}})
    visits_day_24h = await db.site_visits.count_documents({"created_at": {"$gte": (now - timedelta(days=1)).isoformat()}})
    visits_week_1w = await db.site_visits.count_documents({"created_at": {"$gte": (now - timedelta(days=7)).isoformat()}})
    visits_month_1m = await db.site_visits.count_documents({"created_at": {"$gte": (now - timedelta(days=30)).isoformat()}})
    visits_year_1y = await db.site_visits.count_documents({"created_at": {"$gte": (now - timedelta(days=365)).isoformat()}})
    visits_all_time = await db.site_visits.count_documents({})

    return {
        "time_window": window,
        "summary": {
            "total_games": total_games,
            "completed_games": completed_games,
            "in_progress_games": in_progress_games,
            "waiting_games": waiting_games,
            "total_players": total_players,
            "total_rounds": total_rounds,
            "total_spectators": total_spectators,
            "avg_players_per_game": round(total_players / total_games, 1) if total_games else 0,
            "avg_rounds_per_game": round(total_rounds / total_games, 1) if total_games else 0
        },
        "visits": {
            "total_in_window": visits_in_window,
            "day_24h": visits_day_24h,
            "week_1w": visits_week_1w,
            "month_1m": visits_month_1m,
            "year_1y": visits_year_1y,
            "all_time": visits_all_time,
        },
        "rules": rule_counts,
        "timeline": timeline
    }

# ----------------- Admin Active Games, History & Force-Close -----------------

@app.get("/api/admin/games/history", dependencies=[Depends(verify_admin)])
async def get_games_history():
    """Returns persistent match history table + summary stats from MongoDB."""
    db = get_database()
    archived = await db.match_history.find({"is_test": {"$ne": True}}, {"_id": 0}).sort("started_at", -1).to_list(length=300)
    live_games = await db.games.find({"status": {"$in": ["in_progress", "completed"]}, "is_test": {"$ne": True}}, {"_id": 0}).to_list(length=200)

    merged: Dict[str, dict] = {}
    for g in archived:
        if g.get("id"):
            merged[g["id"]] = g

    now = datetime.utcnow()
    for g in live_games:
        g_id = g.get("id")
        if not g_id:
            continue
        players = g.get("players", [])
        host_id = g.get("host_id", "")
        host_player = next((p for p in players if p.get("id") == host_id), None)
        merged[g_id] = {
            "id": g_id,
            "name": g.get("name", "Game Night"),
            "host_name": host_player.get("name", "Host") if host_player else "Host",
            "created_at": g.get("created_at"),
            "started_at": g.get("started_at") or g.get("created_at"),
            "ended_at": g.get("completed_at") or (now.isoformat() if g.get("status") == "in_progress" else g.get("last_activity_at")),
            "status": g.get("status", "in_progress"),
            "scoring_rule": g.get("scoring_rule", "highest_wins"),
            "players_count": len(players),
            "rounds_count": len(g.get("rounds", [])),
            "spectators_count": len(g.get("spectators", [])),
        }

    history = []
    for item in merged.values():
        s_str = item.get("started_at") or item.get("created_at")
        e_str = item.get("ended_at") or item.get("completed_at") or s_str
        duration_sec = 0
        if s_str and e_str:
            try:
                s_dt = datetime.fromisoformat(str(s_str).replace("Z", "+00:00")).replace(tzinfo=None)
                e_dt = datetime.fromisoformat(str(e_str).replace("Z", "+00:00")).replace(tzinfo=None)
                duration_sec = max(0, int((e_dt - s_dt).total_seconds()))
            except Exception:
                duration_sec = 0

        history.append({
            "id": item["id"],
            "name": item.get("name", "Game Night"),
            "host_name": item.get("host_name", "Host"),
            "scoring_rule": item.get("scoring_rule", "highest_wins"),
            "started_at": s_str,
            "ended_at": e_str,
            "duration_seconds": duration_sec,
            "rounds_count": item.get("rounds_count", 0),
            "players_count": item.get("players_count", 0),
            "spectators_count": item.get("spectators_count", 0),
            "status": item.get("status", "completed"),
        })

    history.sort(key=lambda x: str(x.get("started_at") or ""), reverse=True)
    return {
        "summary": {
            "total_matches": len(history),
            "total_rounds": sum(h["rounds_count"] for h in history),
            "total_players": sum(h["players_count"] for h in history),
            "total_audience": sum(h["spectators_count"] for h in history),
        },
        "history": history,
    }


@app.get("/api/admin/games/active", dependencies=[Depends(verify_admin)])
async def get_active_games():
    """Lists all active and in-progress games with real-time socket connections count"""
    db = get_database()
    cursor = db.games.find({"status": {"$in": ["waiting", "in_progress"]}}).sort("created_at", -1)
    games = await cursor.to_list(length=100)

    results = []
    for g in games:
        g_id = g.get("id", "")
        # Find host player name
        host_id = g.get("host_id", "")
        players = g.get("players", [])
        host_name = "Host"
        for p in players:
            if p.get("id") == host_id:
                host_name = p.get("name", "Host")
                break

        results.append({
            "id": g_id,
            "name": g.get("name", "ScoreSync Game"),
            "host_id": host_id,
            "host_name": host_name,
            "scoring_rule": g.get("scoring_rule", "highest_wins"),
            "status": g.get("status", "waiting"),
            "players_count": len(players),
            "rounds_count": len(g.get("rounds", [])),
            "spectators_count": len(g.get("spectators", [])),
            "connected_sockets": len(manager.active_rooms.get(g_id, [])),
            "admission_locked": g.get("admission_locked", False),
            "allow_players": g.get("allow_players", True),
            "allow_viewers": g.get("allow_viewers", True),
            "created_at": g.get("created_at"),
            "last_activity_at": g.get("last_activity_at")
        })
    return results

@app.delete("/api/admin/games/{game_id}", dependencies=[Depends(verify_admin)])
async def admin_terminate_game(game_id: str, request: Request):
    """Force-terminate an active game room and disconnect connected clients"""
    db = get_database()
    g_id = game_id.upper()
    existing = await db.games.find_one({"id": g_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Game not found")

    await db.games.delete_one({"id": g_id})
    await manager.broadcast_game_update(g_id, "GAME_TERMINATED", {"id": g_id})
    await manager.close_room(g_id)

    # Log admin action
    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "game_force_closed",
        "details": {"game_id": g_id, "name": existing.get("name")},
        "ip_address": client_ip,
        "timestamp": datetime.utcnow().isoformat()
    })
    return {"status": "terminated", "game_id": g_id}


@app.delete("/api/admin/games/history/{game_id}", dependencies=[Depends(verify_admin)])
async def delete_game_history_item(game_id: str, request: Request):
    """Delete an individual match record from Active Game History."""
    db = get_database()
    g_id = game_id.upper()
    res_hist = await db.match_history.delete_one({"id": g_id})
    res_game = await db.games.delete_one({"id": g_id, "status": "completed"})

    if res_hist.deleted_count == 0 and res_game.deleted_count == 0:
        existing_live = await db.games.find_one({"id": g_id})
        if not existing_live:
            raise HTTPException(status_code=404, detail="Match history record not found")
        await db.games.delete_one({"id": g_id})
        await manager.broadcast_game_update(g_id, "GAME_TERMINATED", {"id": g_id})
        await manager.close_room(g_id)

    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "game_history_deleted",
        "details": {"game_id": g_id},
        "ip_address": client_ip,
        "timestamp": datetime.utcnow().isoformat()
    })
    return {"status": "deleted", "game_id": g_id}


@app.post("/api/admin/games/{game_id}/broadcast", dependencies=[Depends(verify_admin)])
async def admin_broadcast_to_room(game_id: str, req: BroadcastAlertRequest, request: Request):
    """Broadcasts an admin message ONLY to all members connected inside a specific game room"""
    db = get_database()
    g_id = game_id.upper()
    existing = await db.games.find_one({"id": g_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Game not found")

    clean_msg = (req.message or "").strip()
    if not clean_msg:
        raise HTTPException(status_code=400, detail="Broadcast message cannot be empty")

    host_id = existing.get("host_id", "")
    host_name = "Host"
    for p in existing.get("players", []):
        if p.get("id") == host_id:
            host_name = p.get("name", "Host")
            break

    payload = {
        "id": secrets.token_hex(4),
        "game_id": g_id,
        "host_name": host_name,
        "message": clean_msg,
        "timestamp": datetime.utcnow().isoformat()
    }
    await manager.broadcast_game_update(g_id, "ROOM_ADMIN_MESSAGE", {}, meta=payload)

    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "room_broadcast_sent",
        "details": payload,
        "ip_address": client_ip,
        "timestamp": datetime.utcnow().isoformat()
    })
    return {"status": "broadcast_sent", **payload}

# ----------------- Admin Storage Purge ("One-Click Purge") -----------------

@app.post("/api/admin/storage/purge", dependencies=[Depends(verify_admin)])
async def purge_storage(req: PurgeStorageRequest, request: Request):
    """Purges stale unplayed games or old completed matches to keep MongoDB free tier lean"""
    db = get_database()
    now = datetime.utcnow()
    deleted_count = 0

    if req.purge_type == "stale_games":
        # Delete games waiting with 0 rounds older than 24h
        cutoff = (now - timedelta(hours=24)).isoformat()
        res = await db.games.delete_many({
            "status": "waiting",
            "rounds": {"$size": 0},
            "created_at": {"$lt": cutoff}
        })
        deleted_count = res.deleted_count
    elif req.purge_type == "completed_older_than_days":
        days = max(1, req.days or 30)
        cutoff = (now - timedelta(days=days)).isoformat()
        res_games = await db.games.delete_many({
            "status": "completed",
            "created_at": {"$lt": cutoff}
        })
        res_hist = await db.match_history.delete_many({
            "status": "completed",
            "created_at": {"$lt": cutoff}
        })
        deleted_count = res_games.deleted_count + res_hist.deleted_count
    elif req.purge_type == "custom_duration":
        if not req.start_date or not req.end_date:
            raise HTTPException(status_code=400, detail="Please select both Start Date and End Date.")
        if req.start_date > req.end_date:
            raise HTTPException(status_code=400, detail="Start Date must be on or before End Date.")
        start_iso = f"{req.start_date}T00:00:00"
        end_iso = f"{req.end_date}T23:59:59.999999"
        date_range_query = {"created_at": {"$gte": start_iso, "$lte": end_iso}}
        res_games = await db.games.delete_many({
            "$or": [
                {"created_at": {"$gte": start_iso, "$lte": end_iso}},
                {"started_at": {"$gte": start_iso, "$lte": end_iso}},
            ]
        })
        res_hist = await db.match_history.delete_many({
            "$or": [
                {"created_at": {"$gte": start_iso, "$lte": end_iso}},
                {"started_at": {"$gte": start_iso, "$lte": end_iso}},
            ]
        })
        res_visits = await db.site_visits.delete_many(date_range_query)
        deleted_count = res_games.deleted_count + res_hist.deleted_count + res_visits.deleted_count
        asyncio.create_task(manager.broadcast_admin_live_snapshot())
    elif req.purge_type == "delete_all":
        res_games = await db.games.delete_many({})
        res_hist = await db.match_history.delete_many({})
        res_visits = await db.site_visits.delete_many({})
        await db.live_presence.delete_many({})
        deleted_count = res_games.deleted_count + res_hist.deleted_count + res_visits.deleted_count
        asyncio.create_task(manager.broadcast_admin_live_snapshot())
    else:
        raise HTTPException(status_code=400, detail="Invalid purge_type.")

    # Log action
    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "storage_purged",
        "details": {"purge_type": req.purge_type, "deleted_count": deleted_count, "days": req.days},
        "ip_address": client_ip,
        "timestamp": datetime.utcnow().isoformat()
    })

    return {
        "status": "success",
        "deleted_count": deleted_count,
        "purge_type": req.purge_type,
        "message": f"Successfully deleted {deleted_count} games from database."
    }

# ----------------- Admin Feedback Inbox -----------------

@app.get("/api/admin/feedbacks", dependencies=[Depends(verify_admin)])
async def get_feedbacks(
    category: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status")
):
    db = get_database()
    query = {}
    if category and category in ["bug", "suggestion", "general"]:
        query["category"] = category
    if status_filter and status_filter in ["new", "reviewed", "resolved"]:
        query["status"] = status_filter

    cursor = db.feedbacks.find(query).sort("created_at", -1)
    feedbacks = await cursor.to_list(length=300)
    for f in feedbacks:
        if "_id" in f:
            del f["_id"]
    return feedbacks

@app.patch("/api/admin/feedbacks/{feedback_id}", dependencies=[Depends(verify_admin)])
async def update_feedback_status(feedback_id: str, req: UpdateFeedbackStatusRequest):
    db = get_database()
    if req.status not in ["new", "reviewed", "resolved"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    res = await db.feedbacks.update_one({"id": feedback_id}, {"$set": {"status": req.status}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return {"status": "updated", "id": feedback_id, "new_status": req.status}

@app.delete("/api/admin/feedbacks/{feedback_id}", dependencies=[Depends(verify_admin)])
async def delete_feedback(feedback_id: str):
    db = get_database()
    res = await db.feedbacks.delete_one({"id": feedback_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return {"status": "deleted", "id": feedback_id}

# ----------------- Admin Persistent Announcements -----------------

@app.get("/api/admin/announcements", dependencies=[Depends(verify_admin)])
async def get_admin_announcements():
    return await _prune_and_list_announcements()


@app.post("/api/admin/announcements", dependencies=[Depends(verify_admin)])
async def create_admin_announcement(req: CreateAnnouncementRequest, request: Request):
    clean_msg = (req.message or "").strip()
    if not clean_msg:
        raise HTTPException(status_code=400, detail="Announcement message cannot be empty.")

    now = datetime.utcnow()
    expires_dt = now + timedelta(days=90)
    ann_id = secrets.token_hex(6)

    doc = {
        "id": ann_id,
        "message": clean_msg,
        "created_at": now.isoformat() + "Z",
        "expires_at": expires_dt.isoformat(),
        "expires_at_dt": expires_dt,
    }
    db = get_database()
    await db.announcements.insert_one(doc)
    await manager.broadcast_global_alert("ANNOUNCEMENTS_UPDATED", {"action": "created", "id": ann_id})

    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "announcement_created",
        "details": {"id": ann_id, "message": clean_msg},
        "ip_address": client_ip,
        "timestamp": now.isoformat()
    })
    return {
        "id": ann_id,
        "message": clean_msg,
        "created_at": doc["created_at"],
        "expires_at": doc["expires_at"],
    }


@app.delete("/api/admin/announcements/{announcement_id}", dependencies=[Depends(verify_admin)])
async def delete_admin_announcement(announcement_id: str, request: Request):
    db = get_database()
    res = await db.announcements.delete_one({"id": announcement_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Announcement not found")

    await manager.broadcast_global_alert("ANNOUNCEMENTS_UPDATED", {"action": "deleted", "id": announcement_id})

    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "announcement_deleted",
        "details": {"id": announcement_id},
        "ip_address": client_ip,
        "timestamp": datetime.utcnow().isoformat()
    })
    return {"status": "deleted", "id": announcement_id}


# ----------------- Admin Maintenance & Live Broadcast -----------------

@app.get("/api/admin/maintenance", dependencies=[Depends(verify_admin)])
async def get_admin_maintenance():
    public_status = await get_public_maintenance_status()
    start_dt = _parse_utc(public_status.get("scheduled_start"))
    end_dt = _parse_utc(public_status.get("scheduled_end"))
    now_dt = datetime.utcnow()

    schedule_status = "none"
    if start_dt and end_dt:
        if now_dt < start_dt:
            schedule_status = "scheduled"
        elif start_dt <= now_dt <= end_dt:
            schedule_status = "active"
        else:
            schedule_status = "expired"
    elif start_dt:
        schedule_status = "scheduled" if now_dt < start_dt else "active"

    return {
        **public_status,
        "effective_is_active": public_status["is_active"],
        "schedule_status": schedule_status,
    }

@app.post("/api/admin/maintenance", dependencies=[Depends(verify_admin)])
async def set_admin_maintenance(req: UpdateMaintenanceRequest, request: Request):
    """Sets granular shutdown modes (games, feedback, master) or scheduled maintenance"""
    start_dt = _parse_utc(req.scheduled_start)
    end_dt = _parse_utc(req.scheduled_end)

    if req.scheduled_start and not start_dt:
        raise HTTPException(status_code=400, detail="Invalid scheduled start time format.")
    if req.scheduled_end and not end_dt:
        raise HTTPException(status_code=400, detail="Invalid scheduled end time format.")
    if (start_dt and not end_dt) or (end_dt and not start_dt):
        raise HTTPException(status_code=400, detail="Both scheduled start time and end time are required.")
    if start_dt and end_dt and end_dt <= start_dt:
        raise HTTPException(status_code=400, detail="Scheduled end time must be after scheduled start time.")

    db = get_database()
    is_games = bool(req.disable_games or req.is_active)
    is_feedback = bool(req.disable_feedback)
    is_master = bool(req.master_shutdown)

    doc = {
        "key": "maintenance",
        "is_active": is_games or is_master,
        "disable_games": is_games,
        "disable_feedback": is_feedback,
        "master_shutdown": is_master,
        "message": req.message or "ScoreSync is currently undergoing scheduled maintenance.",
        "scheduled_message": req.scheduled_message or "ScoreSync has upcoming scheduled maintenance. Please plan ahead!",
        "scheduled_start": req.scheduled_start,
        "scheduled_end": req.scheduled_end,
        "updated_at": datetime.utcnow().isoformat()
    }
    await db.system_config.update_one({"key": "maintenance"}, {"$set": doc}, upsert=True)

    effective_status = await get_public_maintenance_status()
    # Broadcast effective maintenance update event to all active game rooms and global system visitors instantly
    await manager.broadcast_global_alert("MAINTENANCE_UPDATE", effective_status)

    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "maintenance_updated",
        "details": doc,
        "ip_address": client_ip,
        "timestamp": datetime.utcnow().isoformat()
    })
    return {"status": "success", "maintenance": effective_status}


@app.delete("/api/admin/maintenance/schedule", dependencies=[Depends(verify_admin)])
async def delete_admin_maintenance_schedule(request: Request):
    """Clears scheduled maintenance dates and broadcasts updated state to all screens"""
    db = get_database()
    await db.system_config.update_one(
        {"key": "maintenance"},
        {
            "$set": {
                "scheduled_start": None,
                "scheduled_end": None,
                "updated_at": datetime.utcnow().isoformat()
            }
        },
        upsert=True
    )

    effective_status = await get_public_maintenance_status()
    await manager.broadcast_global_alert("MAINTENANCE_UPDATE", effective_status)

    client_ip = request.client.host if request.client else "unknown"
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "maintenance_schedule_deleted",
        "details": {"scheduled_start": None, "scheduled_end": None},
        "ip_address": client_ip,
        "timestamp": datetime.utcnow().isoformat()
    })
    return {"status": "success", "maintenance": effective_status}

@app.post("/api/admin/broadcast", dependencies=[Depends(verify_admin)])
async def broadcast_live_alert(req: BroadcastAlertRequest, request: Request):
    """Dispatches a global live alert ticker across all active games immediately"""
    alert_payload = {
        "id": secrets.token_hex(4),
        "message": req.message,
        "alert_type": req.alert_type or "info",
        "timestamp": datetime.utcnow().isoformat()
    }
    await manager.broadcast_global_alert("GLOBAL_ANNOUNCEMENT", alert_payload)

    client_ip = request.client.host if request.client else "unknown"
    db = get_database()
    await db.admin_audit_logs.insert_one({
        "id": secrets.token_hex(6),
        "action": "global_broadcast_sent",
        "details": alert_payload,
        "ip_address": client_ip,
        "timestamp": datetime.utcnow().isoformat()
    })
    return {"status": "broadcast_sent", "payload": alert_payload}

# ----------------- Admin Security & Audit Trail -----------------

@app.get("/api/admin/security/audit", dependencies=[Depends(verify_admin)])
async def get_security_audit():
    """Retrieves recent admin security action logs and failed login attempt history"""
    db = get_database()
    cursor = db.admin_audit_logs.find().sort("timestamp", -1).limit(60)
    logs = await cursor.to_list(length=60)
    for l in logs:
        if "_id" in l:
            del l["_id"]

    return {
        "audit_logs": logs,
        "active_lockouts_count": sum(1 for v in failed_login_tracker.values() if v.get("locked_until") and v["locked_until"] > datetime.utcnow()),
        "tracked_failed_ips": len(failed_login_tracker)
    }

# ----------------- WebSocket Live Connection -----------------

@app.websocket("/ws/system")
async def system_websocket_endpoint(websocket: WebSocket):
    """Global system WebSocket for instant maintenance & announcement pushes on all screens"""
    await manager.connect_system(websocket)
    try:
        status_payload = await get_public_maintenance_status()
        await websocket.send_text(json.dumps({
            "event": "MAINTENANCE_UPDATE",
            "meta": status_payload,
            "timestamp": datetime.utcnow().isoformat()
        }, default=str))

        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except (WebSocketDisconnect, Exception):
        manager.disconnect_system(websocket)


@app.websocket("/ws/admin")
async def admin_websocket_endpoint(websocket: WebSocket, token: Optional[str] = Query(None)):
    """Authenticated real-time WebSocket pushing instant active games & connected device counts"""
    if not token:
        await websocket.close(code=4001)
        return

    db = get_database()
    session = await db.admin_sessions.find_one({"token_hash": hash_token(token.strip())})
    if not session:
        await websocket.close(code=4001)
        return

    try:
        expires_at = datetime.fromisoformat(session.get("expires_at", ""))
    except Exception:
        expires_at = datetime.min
    if datetime.utcnow() >= expires_at:
        await websocket.close(code=4001)
        return

    await manager.connect_admin(websocket)
    try:
        snapshot = await manager.build_admin_live_snapshot()
        await websocket.send_text(json.dumps(snapshot, default=str))

        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except (WebSocketDisconnect, Exception):
        manager.disconnect_admin(websocket)


@app.websocket("/ws/{game_id}")
async def game_websocket_endpoint(
    websocket: WebSocket,
    game_id: str,
    device_token: Optional[str] = Query(None),
    host_token: Optional[str] = Query(None),
):
    db = get_database()
    game_dict = await db.games.find_one({"id": game_id.upper()})
    if game_dict:
        game = GameModel(**game_dict)
        if not game.allow_viewers and not _is_authorized_room_member(game, host_token, device_token):
            await websocket.close(code=4003)
            return

    await manager.connect(game_id.upper(), websocket)
    try:
        # Push immediate state hydration to newly connected or reconnected client
        game_dict = await db.games.find_one({"id": game_id.upper()})
        if game_dict:
            game = GameModel(**game_dict)
            game_res = serialize_public_game(game)
            sync_msg = {
                "event": "SYNC_STATE",
                "game": game_res,
                "timestamp": datetime.utcnow().isoformat()
            }
            await websocket.send_text(json.dumps(sync_msg, default=str))

        while True:
            # Keep socket alive; clients can send heartbeat pings or reactions
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
            else:
                try:
                    payload = json.loads(data)
                    if payload.get("action") == "reaction":
                        emoji = payload.get("emoji")
                        if emoji and isinstance(emoji, str) and len(emoji) <= 4:
                            await manager.broadcast_game_update(
                                game_id.upper(),
                                "EMOJI_REACTION",
                                {},
                                meta={"emoji": emoji, "id": secrets.token_hex(4)}
                            )
                except Exception:
                    pass
    except (WebSocketDisconnect, Exception):
        manager.disconnect(game_id.upper(), websocket)

# ----------------- Serve Frontend (Single-Service Monolith) -----------------

frontend_dist = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if frontend_dist.exists():
    app.mount("/assets", StaticFiles(directory=str(frontend_dist / "assets")), name="assets")

    @app.api_route("/{full_path:path}", methods=["GET", "HEAD", "OPTIONS"])
    async def serve_react_app(full_path: str):
        # Don't intercept API or WS routes
        if full_path.startswith("api") or full_path.startswith("ws"):
            raise HTTPException(status_code=404)
        file_path = frontend_dist / full_path
        if file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(frontend_dist / "index.html")
