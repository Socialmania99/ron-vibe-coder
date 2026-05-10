"""
Pydantic models for request/response validation.
"""

from typing import Literal, Optional
from pydantic import BaseModel, Field


# ── Chat ──────────────────────────────────────────────────────────────────────
class Message(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str


class ChatRequest(BaseModel):
    messages: list[Message] = Field(..., min_length=1)
    model: Optional[str] = None

    model_config = {
        "json_schema_extra": {
            "example": {
                "messages": [{"role": "user", "content": "Build a REST API in Python"}],
                "model": "llama-3.3-70b-versatile",
            }
        }
    }


class ChatResponse(BaseModel):
    content: str
    model_used: str
    attempt: int
    fix_applied: Optional[str] = None
    tokens: int


# ── Models list ───────────────────────────────────────────────────────────────
class ModelInfo(BaseModel):
    id: str
    label: str
    recommended: bool


class ModelsResponse(BaseModel):
    models: list[ModelInfo]
    default: str


# ── Projects ──────────────────────────────────────────────────────────────────
ProjectType = Literal["web", "mobile", "ai", "game", "api", "data"]


class Project(BaseModel):
    id: int
    name: str
    type: ProjectType
    icon: str
    created: str
    description: str


class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    type: ProjectType
    description: Optional[str] = None

    model_config = {
        "json_schema_extra": {
            "example": {"name": "my-cool-app", "type": "web", "description": "A web app"}
        }
    }


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[ProjectType] = None
    description: Optional[str] = None
