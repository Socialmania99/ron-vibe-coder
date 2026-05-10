# Setup Guide — Ron Vibe Coder

Extended documentation for running and configuring the project.

---

## Architecture

```
Browser (Vanilla JS)
      │
      │  HTTP  (same origin)
      ▼
FastAPI (Python)           ← serves frontend static files too
      │
      │  HTTPS (Groq API)
      ▼
Groq Cloud (LLM inference)
  - Llama 3.3 70B
  - Llama 3.1 8B
  - Mixtral 8x7B
  - Gemma 2 9B
```

The Python backend acts as a **secure proxy** — your `GROQ_API_KEY` never touches the browser.

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `GROQ_API_KEY` | ✅ Yes | — | From [console.groq.com](https://console.groq.com) |
| `DEFAULT_MODEL` | No | `llama-3.3-70b-versatile` | Preferred LLM |
| `PORT` | No | `8000` | Server port |

---

## Running in Development

```bash
cd backend
source venv/bin/activate       # or venv\Scripts\activate on Windows
uvicorn main:app --reload --port 8000
```

- Dashboard: **http://localhost:8000**
- API docs:  **http://localhost:8000/docs**
- Health:    **http://localhost:8000/api/health**

---

## Running with Docker

```bash
# Create .env in project root
echo "GROQ_API_KEY=gsk_yourkey" > .env

docker-compose up --build
```

---

## Self-Healing Engine

The `groq_service.py` implements 4 automatic recovery strategies:

| Attempt | Strategy | Delay |
|---|---|---|
| 0 | Try preferred model, 4096 tokens | None |
| 1 | Retry same model | 800ms |
| 2 | Switch to fallback model, 2048 tokens | 2s |
| 3 | Next fallback + trimmed context (last 4 msgs) | 2s |

On 429 rate-limit: extra 3s wait is added before retry.

---

## Project Data Persistence

Projects are stored in `backend/data/projects.json` (auto-created).  
This file is in `.gitignore` so it won't be committed.

---

## Adding a New API Route

1. Create `backend/routes/your_route.py`
2. Add Pydantic models to `backend/models/schemas.py`
3. Register in `backend/main.py`:
   ```python
   from routes import your_route
   app.include_router(your_route.router, prefix="/api/your", tags=["Your Tag"])
   ```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `BACKEND OFFLINE` in dashboard | Start backend: `uvicorn main:app --reload` |
| `Invalid API key` error | Check `GROQ_API_KEY` in `backend/.env` |
| Port 8000 in use | `PORT=8001 uvicorn main:app --reload` |
| CORS errors | Already handled — check you're on `localhost:8000` |
| Projects not saving | Check `backend/data/` directory exists and is writable |
