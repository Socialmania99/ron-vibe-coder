# Contributing to Ron Vibe Coder

Thank you for your interest in contributing! 🎉

## Getting Started

1. **Fork** the repo on GitHub
2. **Clone** your fork: `git clone https://github.com/YOUR_USERNAME/ron-vibe-coder.git`
3. **Create a branch**: `git checkout -b feature/your-feature-name`
4. **Set up** the project (see README.md)

## Branch Naming

| Type | Pattern | Example |
|---|---|---|
| Feature | `feature/...` | `feature/voice-input` |
| Bug fix | `fix/...` | `fix/chat-scroll` |
| Docs | `docs/...` | `docs/api-reference` |
| Refactor | `refactor/...` | `refactor/agent-service` |

## Commit Style (Conventional Commits)

```
feat: add voice input to build card
fix: resolve chat scroll on mobile
docs: update API reference
refactor: split groq_service into strategies
style: format backend with ruff
test: add agent route tests
```

## Pull Request Checklist

- [ ] Code runs locally without errors
- [ ] Backend: no ruff lint errors (`ruff check backend/`)
- [ ] New features have a brief description in the PR body
- [ ] No `.env` or secrets committed

## Code Style

**Python:** Follow PEP 8, use type hints, max line 100 chars.  
**JavaScript:** ES2022, no build step required, keep modules self-contained.  
**CSS:** Variables-first, mobile-aware, no `!important` abuse.

## Questions?

Open a [GitHub Discussion](../../discussions) or file an issue.
