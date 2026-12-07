"""Thin LLM wrapper. Returns None when no API key is set so callers fall back to heuristics."""
import json
import os
import re


def available() -> bool:
    return bool(os.getenv("ANTHROPIC_API_KEY"))


def complete(system: str, prompt: str, history: list[dict] | None = None, max_tokens: int = 1500) -> str | None:
    if not available():
        return None
    try:
        import anthropic

        client = anthropic.Anthropic()
        msgs = (history or []) + [{"role": "user", "content": prompt}]
        r = client.messages.create(
            model=os.getenv("LLM_MODEL", "claude-sonnet-4-6"),
            max_tokens=max_tokens, system=system, messages=msgs,
        )
        return "".join(b.text for b in r.content if b.type == "text")
    except Exception:
        return None


def complete_json(system: str, prompt: str):
    out = complete(system + " Respond with valid JSON only, no prose or code fences.", prompt)
    if not out:
        return None
    try:
        return json.loads(re.sub(r"^```(?:json)?|```$", "", out.strip(), flags=re.M).strip())
    except Exception:
        return None
