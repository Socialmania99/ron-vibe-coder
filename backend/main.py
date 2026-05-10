"""
Ron Vibe Coder — Backend API
FastAPI application entry point
"""

import os
from contextlib import asynccontextmanager
from pathlib import Path

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse

from routes import agent, projects

load_dotenv()

# ── Lifespan ──────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    key = os.getenv("GROQ_API_KEY", "")
    status = "✅ GROQ_API_KEY found" if key else "⚠️  GROQ_API_KEY missing — set it in .env"
    print(f"\n🚀 Ron Vibe Coder API starting on port {os.getenv('PORT', 8000)}")
    print(f"   {status}")
    print(f"   Docs: http://localhost:{os.getenv('PORT', 8000)}/docs\n")
    yield
    print("\n👋 Ron Vibe Coder API shutting down.\n")


# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Ron Vibe Coder API",
    description=(
        "AI-powered coding agent with self-healing engine. "
        "Powered by Groq LLMs (Llama 3.3, Mixtral, Gemma 2)."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(agent.router,    prefix="/api/agent",    tags=["🤖 Agent"])
app.include_router(projects.router, prefix="/api/projects", tags=["📁 Projects"])


# ── Health ────────────────────────────────────────────────────────────────────
@app.get("/api/health", tags=["🔧 System"])
async def health():
    """Health check — returns API status and model availability."""
    key = os.getenv("GROQ_API_KEY", "")
    return JSONResponse({
        "status": "ok",
        "version": "1.0.0",
        "groq_key_set": bool(key),
        "default_model": os.getenv("DEFAULT_MODEL", "llama-3.3-70b-versatile"),
    })


# ── Serve Frontend ────────────────────────────────────────────────────────────
frontend_dir = Path(__file__).parent.parent / "frontend"
if frontend_dir.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dir), html=True), name="frontend")


# ── Dev Runner ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
