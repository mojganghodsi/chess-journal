#!/usr/bin/env python3
"""Print this project's Claude Code conversations as a readable timeline. Read-only.

Usage: python3 scripts/session-log.py [--since "YYYY-MM-DD HH:MM"] [--full]
Times are local. Replies are shortened unless --full is given.
"""
import argparse, json, re
from datetime import datetime
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("--since", default="", help="only entries at or after this local time")
ap.add_argument("--full", action="store_true", help="do not shorten assistant replies")
args = ap.parse_args()

root = Path(__file__).resolve().parent.parent
folder = Path.home() / ".claude/projects" / re.sub(r"[^A-Za-z0-9]", "-", str(root))
# Oldest first, so a copied session's entries are credited to the original.
# Worktree sessions are stored in sibling folders.
folders = [folder, *folder.parent.glob(folder.name + "--claude-worktrees-*")]
files = sorted((f for d in folders for f in d.glob("*.jsonl")), key=lambda f: getattr(f.stat(), "st_birthtime", f.stat().st_mtime))
if not files:
    raise SystemExit(f"No transcripts found in {folder}")

rows, seen = [], set()
for f in files:
    for line in f.open(encoding="utf-8"):
        try:
            d = json.loads(line)
        except ValueError:
            continue
        if d.get("isCompactSummary") or (d.get("uuid") and d["uuid"] in seen):
            continue  # automatic summary, or already read from the original session
        seen.add(d.get("uuid"))
        # Messages typed while the agent was working are stored as attachments.
        q = d.get("attachment") or {}
        if q.get("type") == "queued_command" and (q.get("origin") or {}).get("kind") == "human":
            d = {**d, "type": "user", "message": {"content": q.get("prompt", "")}}
        if d.get("type") not in ("user", "assistant") or d.get("isSidechain") or d.get("isMeta"):
            continue
        if not d.get("timestamp"):
            continue
        ts = datetime.fromisoformat(d["timestamp"].replace("Z", "+00:00")).astimezone()
        when = ts.strftime("%Y-%m-%d %H:%M")
        if when < args.since:
            continue
        content = d.get("message", {}).get("content", "")
        if isinstance(content, str):
            content = [{"type": "text", "text": content}]
        for b in content:
            if b.get("type") == "text":
                text = re.sub(r"<system-reminder>.*?</system-reminder>", "", b["text"], flags=re.S).strip()
                name = re.search(r"<command-name>(.*?)</command-name>", text, re.S)
                if name:
                    a = re.search(r"<command-args>(.*?)</command-args>", text, re.S)
                    text = f"[typed command] {name[1]} {a[1] if a else ''}"
                if d["type"] == "user" and re.search(r"<(agent-message|task-notification)\b", text):
                    continue  # automated, not typed by the owner
                who = "USER" if d["type"] == "user" else "ASSISTANT"
                if who == "ASSISTANT" and not args.full and len(text) > 1500:
                    text = text[:1500] + " [... shortened, use --full]"
            elif b.get("type") == "tool_use" and b.get("name") in ("Agent", "Skill", "AskUserQuestion"):
                who, text = "TOOL", f"{b['name']}: {json.dumps(b['input'], ensure_ascii=False)[:600]}"
            elif b.get("type") == "tool_use" and b.get("name") in ("Write", "Edit"):
                who, text = "TOOL", f"{b['name']}: {b['input'].get('file_path', '')}"
            else:
                continue
            if text:
                rows.append((ts, f.stem[:8], when, who, text))

for _, sid, when, who, text in sorted(rows, key=lambda r: r[0]):
    print(f"\n[{when}] session {sid} {who}: {text}")
