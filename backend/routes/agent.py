"""
Agent routes — /api/agent
Handles AI chat with self-healing Groq calls.
"""

import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

from models.schemas import ChatRequest, ChatResponse, ModelsResponse
from services.groq_service import call_groq_with_healing, FALLBACK_MODELS

router = APIRouter()


@router.post("/chat", response_model=ChatResponse, summary="Send a message to the AI agent")
async def chat(req: ChatRequest):
    """
    Send a conversation to the AI coding agent.

    - **messages**: list of `{role, content}` objects (user / assistant turns)
    - **model**: preferred Groq model (falls back automatically on failure)

    The self-healing engine retries with up to 4 strategies before returning an error.
    """
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="GROQ_API_KEY not configured on server. Add it to backend/.env",
        )

    try:
        result = await call_groq_with_healing(
            messages=[m.model_dump() for m in req.messages],
            preferred_model=req.model or os.getenv("DEFAULT_MODEL", "llama-3.3-70b-versatile"),
            api_key=api_key,
        )
        return ChatResponse(
            content=result["content"],
            model_used=result["model_used"],
            attempt=result["attempt"],
            fix_applied=result["fix_applied"],
            tokens=result["tokens"],
        )

    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {exc}")


@router.get("/models", response_model=ModelsResponse, summary="List available models")
async def list_models():
    """Returns the list of available Groq models Ron Vibe Coder supports."""
    models = [
        {"id": "llama-3.3-70b-versatile", "label": "Llama 3.3 70B", "recommended": True},
        {"id": "llama-3.1-8b-instant",    "label": "Llama 3.1 8B (Fast)", "recommended": False},
        {"id": "mixtral-8x7b-32768",      "label": "Mixtral 8x7B", "recommended": False},
        {"id": "gemma2-9b-it",            "label": "Gemma 2 9B", "recommended": False},
    ]
    return ModelsResponse(models=models, default=os.getenv("DEFAULT_MODEL", models[0]["id"]))
