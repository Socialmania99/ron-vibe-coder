"""
Groq API service with 4-strategy self-healing engine.
Strategies: retry → rate-limit wait → model fallback → context trim
"""

import asyncio
import os
from typing import Optional

import httpx

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

FALLBACK_MODELS = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
    "mixtral-8x7b-32768",
    "gemma2-9b-it",
]

SYSTEM_PROMPT = """You are VIBE, an elite AI coding agent inside Ron Vibe Coder.
For coding tasks:
1. Start with PLAN: (one concise line)
2. Write clean, production-ready code in markdown fenced code blocks with language specified
3. End with USAGE: (one line on how to run it)
For debugging: identify root cause first, then show the fix.
Be precise and direct. Always use proper markdown code fences."""


async def call_groq_with_healing(
    messages: list[dict],
    preferred_model: str,
    api_key: str,
) -> dict:
    """
    Send messages to Groq with automatic self-healing.

    Healing strategies (in order):
      1. Try preferred model at full token limit
      2. Retry same model after 800ms pause
      3. On 429 rate-limit: wait 3s, try fallback model
      4. Trim context to last 4 messages + try next fallback

    Returns:
        {
            "content": str,
            "model_used": str,
            "attempt": int,
            "fix_applied": str | None,
            "tokens": int,
        }

    Raises:
        RuntimeError if all strategies are exhausted.
    """
    models_to_try = [preferred_model] + [m for m in FALLBACK_MODELS if m != preferred_model]
    last_error: Optional[str] = None

    for attempt, model in enumerate(models_to_try):
        max_tokens = 4096 if attempt < 2 else 2048
        context = messages if attempt < 2 else messages[-4:]
        fix_label = _build_fix_label(attempt, model, last_error)

        if attempt == 1:
            await asyncio.sleep(0.8)
        elif attempt > 1:
            await asyncio.sleep(2.0)

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                resp = await client.post(
                    GROQ_URL,
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": model,
                        "messages": [{"role": "system", "content": SYSTEM_PROMPT}, *context],
                        "max_tokens": max_tokens,
                        "temperature": 0.7,
                    },
                )

            data = resp.json()

            if resp.status_code == 401:
                raise RuntimeError("Invalid API key. Update GROQ_API_KEY in your .env file.")

            if resp.status_code == 429:
                last_error = "rate_limit"
                await asyncio.sleep(3.0)
                continue

            if not resp.is_success:
                last_error = data.get("error", {}).get("message", f"HTTP {resp.status_code}")
                continue

            return {
                "content": data["choices"][0]["message"]["content"],
                "model_used": model,
                "attempt": attempt,
                "fix_applied": fix_label,
                "tokens": data.get("usage", {}).get("total_tokens", 0),
            }

        except RuntimeError:
            raise
        except Exception as exc:
            last_error = str(exc)
            if attempt == len(models_to_try) - 1:
                raise RuntimeError(
                    f"All self-healing strategies exhausted. Last error: {last_error}"
                ) from exc
            continue

    raise RuntimeError(f"All strategies failed. Last error: {last_error}")


def _build_fix_label(attempt: int, model: str, last_error: Optional[str]) -> Optional[str]:
    if attempt == 0:
        return None
    rate_note = " (rate-limit: waited 3s)" if last_error == "rate_limit" else ""
    labels = [
        f"FIX #1: Retrying with {model}{rate_note}",
        f"FIX #2: Switching to {model} + reduced context{rate_note}",
        f"FIX #3: Final fallback → {model} + trimmed context{rate_note}",
    ]
    return labels[min(attempt - 1, len(labels) - 1)]
