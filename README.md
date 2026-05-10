<div align="center">

<img src="https://img.shields.io/badge/Ron%20Vibe%20Coder-AI%20Coding%20Agent-7c3aed?style=for-the-badge&logo=sparkles&logoColor=white" alt="Ron Vibe Coder"/>

# 🤖 Ron Vibe Coder

**An AI-powered full-stack coding agent dashboard — built with Python & JavaScript**

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Groq](https://img.shields.io/badge/Groq-LLM%20API-FF6B35?style=flat-square&logo=lightning&logoColor=white)](https://console.groq.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)

[Features](#-features) · [Quick Start](#-quick-start) · [File Structure](#-file-structure) · [API Docs](#-api-reference) · [Contributing](#-contributing)

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🧠 **Self-Healing AI Agent** | Auto-retries on failure using 4 fallback strategies (model swap, context trim, rate-limit recovery) |
| ⚡ **Groq Powered** | Llama 3.3 70B, Mixtral 8x7B, Gemma 2 — free tier, ~700 tokens/sec |
| 🐍 **Python Backend** | FastAPI proxy keeps your API key server-side, never exposed to browser |
| 🌐 **Vanilla JS Frontend** | Zero-dependency modular dashboard — no React, no build step |
| 🌗 **Light / Dark Mode** | Persistent theme with smooth transition |
| 📁 **Project Management** | Create, filter, and manage coding projects with local persistence |
| 🔐 **Secrets Manager** | Secure key-value store for API keys and environment variables |
| 🚀 **Deploy View** | One-click deploy to Vercel, Netlify, Railway, Docker, AWS, Firebase |
| 🐳 **Docker Ready** | `docker-compose up` and everything runs |
| 🔄 **REST API** | Full documented API at `/docs` (Swagger UI auto-generated) |

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- A free [Groq API key](https://console.groq.com) (no credit card)

### 1 — Clone

```bash
git clone https://github.com/YOUR_USERNAME/ron-vibe-coder.git
cd ron-vibe-coder
```

### 2 — Backend Setup

```bash
cd backend
python -m venv venv

# macOS / Linux
source venv/bin/activate

# Windows
venv\Scripts\activate

pip install -r requirements.txt
```

### 3 — Environment Variables

```bash
cp .env.example .env
# Open .env and add your GROQ_API_KEY
```

`.env`:
```env
GROQ_API_KEY=gsk_your_key_here
DEFAULT_MODEL=llama-3.3-70b-versatile
PORT=8000
```

### 4 — Run

```bash
# From /backend
uvicorn main:app --reload --port 8000
```

Open **http://localhost:8000** — dashboard loads automatically.

### Docker (alternative)

```bash
# From project root
docker-compose up --build
```

---

## 📁 File Structure

```
ron-vibe-coder/
│
├── .github/
│   ├── workflows/
│   │   └── ci.yml                  # GitHub Actions CI pipeline
│   └── ISSUE_TEMPLATE/
│       ├── bug_report.md
│       └── feature_request.md
│
├── backend/                        # Python / FastAPI
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── agent.py                # POST /api/agent/chat  (self-healing)
│   │   └── projects.py             # CRUD /api/projects
│   ├── services/
│   │   ├── __init__.py
│   │   └── groq_service.py         # Groq API client + healing engine
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py              # Pydantic request/response models
│   ├── main.py                     # FastAPI app + static file serving
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                       # Vanilla JS + HTML
│   ├── css/
│   │   └── styles.css              # Full dashboard styles + themes
│   ├── js/
│   │   ├── app.js                  # Router, nav, init
│   │   ├── agent.js                # Chat engine, code rendering
│   │   ├── projects.js             # Project CRUD UI
│   │   ├── deploy.js               # Deploy view
│   │   ├── secrets.js              # Secrets manager
│   │   └── theme.js                # Light/dark, settings, user
│   └── index.html                  # Dashboard shell
│
├── docs/
│   └── SETUP.md                    # Extended setup documentation
│
├── .gitignore
├── CONTRIBUTING.md
├── GITHUB_GUIDE.md                 # Step-by-step GitHub upload guide
├── LICENSE
├── README.md
└── docker-compose.yml
```

---

## 🔌 API Reference

Once running, visit **http://localhost:8000/docs** for interactive Swagger UI.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/agent/chat` | Send message to AI agent (self-healing) |
| `GET` | `/api/agent/models` | List available Groq models |
| `GET` | `/api/projects` | List all projects |
| `POST` | `/api/projects` | Create a new project |
| `PUT` | `/api/projects/{id}` | Update a project |
| `DELETE` | `/api/projects/{id}` | Delete a project |
| `GET` | `/api/health` | Health check |

### Chat Request Example

```bash
curl -X POST http://localhost:8000/api/agent/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Build a REST API in Python"}],
    "model": "llama-3.3-70b-versatile"
  }'
```

---

## 🔧 Self-Healing Engine

The AI agent never just fails — it recovers automatically:

```
Request → Try preferred model (4096 tokens)
       ↓ fails
       → Retry same model after 800ms
       ↓ fails
       → Switch to fallback model (2048 tokens)
       ↓ fails (rate limit 429)
       → Wait 3s → retry with trimmed context (last 4 messages)
       ↓ fails
       → Final fallback model → report to user
```

Healing attempts are surfaced in the UI with a **SELF-HEALING** badge.

---

## 🤝 Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

```bash
# Fork → Clone → Branch → PR
git checkout -b feature/your-feature-name
git commit -m "feat: add your feature"
git push origin feature/your-feature-name
# Open Pull Request on GitHub
```

---

## 📜 License

MIT © Ron — see [LICENSE](LICENSE)

---

<div align="center">
Built with ❤️ using Python, FastAPI, and Vanilla JS · Powered by Groq &
Crafted by Socialmania99
</div>
