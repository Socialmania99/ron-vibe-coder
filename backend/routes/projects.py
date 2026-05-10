"""
Projects routes — /api/projects
In-memory store with JSON file persistence.
"""

import json
import time
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, HTTPException
from models.schemas import Project, ProjectCreate, ProjectUpdate

router = APIRouter()

# ── Persistence ───────────────────────────────────────────────────────────────
DATA_FILE = Path(__file__).parent.parent / "data" / "projects.json"
DATA_FILE.parent.mkdir(exist_ok=True)

_DEFAULTS = [
    {"id": 1, "name": "ai-video-generator", "type": "ai",     "icon": "🤖", "created": "2 days ago",   "description": "AI-powered video generation tool"},
    {"id": 2, "name": "data-analyzer",      "type": "data",   "icon": "📊", "created": "4 days ago",   "description": "Interactive data visualization dashboard"},
    {"id": 3, "name": "ecommerce-app",      "type": "web",    "icon": "🌐", "created": "1 week ago",   "description": "Full-stack e-commerce platform"},
    {"id": 4, "name": "carwash-game",       "type": "game",   "icon": "🎮", "created": "2 weeks ago",  "description": "Casual browser-based game"},
]

def _load() -> list[dict]:
    try:
        return json.loads(DATA_FILE.read_text())
    except Exception:
        DATA_FILE.write_text(json.dumps(_DEFAULTS, indent=2))
        return list(_DEFAULTS)

def _save(data: list[dict]):
    DATA_FILE.write_text(json.dumps(data, indent=2))

# ── Routes ────────────────────────────────────────────────────────────────────
@router.get("/", response_model=list[Project], summary="List all projects")
async def list_projects(type: Optional[str] = None):
    """Returns all projects, optionally filtered by type (web, mobile, ai, game, api, data)."""
    projects = _load()
    if type:
        projects = [p for p in projects if p.get("type") == type]
    return projects


@router.post("/", response_model=Project, status_code=201, summary="Create a project")
async def create_project(body: ProjectCreate):
    """Creates a new project and persists it."""
    projects = _load()
    icons = {"web": "🌐", "mobile": "📱", "ai": "🤖", "game": "🎮", "api": "⚡", "data": "📊"}
    new_proj = {
        "id": int(time.time() * 1000),
        "name": body.name.lower().replace(" ", "-"),
        "type": body.type,
        "icon": icons.get(body.type, "📁"),
        "created": "Just now",
        "description": body.description or f"A {body.type} project built with Ron Vibe Coder.",
    }
    projects.insert(0, new_proj)
    _save(projects)
    return new_proj


@router.put("/{project_id}", response_model=Project, summary="Update a project")
async def update_project(project_id: int, body: ProjectUpdate):
    """Updates name, description, or type of an existing project."""
    projects = _load()
    for i, p in enumerate(projects):
        if p["id"] == project_id:
            if body.name:        projects[i]["name"] = body.name
            if body.description: projects[i]["description"] = body.description
            if body.type:        projects[i]["type"] = body.type
            _save(projects)
            return projects[i]
    raise HTTPException(status_code=404, detail=f"Project {project_id} not found")


@router.delete("/{project_id}", summary="Delete a project")
async def delete_project(project_id: int):
    """Deletes a project by ID."""
    projects = _load()
    filtered = [p for p in projects if p["id"] != project_id]
    if len(filtered) == len(projects):
        raise HTTPException(status_code=404, detail=f"Project {project_id} not found")
    _save(filtered)
    return {"deleted": project_id}
