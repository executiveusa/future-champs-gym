#!/usr/bin/env python3
"""Future Champs - The Corner AI-Agent Editorial Publishing CLI.

Allows AI agents (Instinct, FirstMate, Hermes, Antigravity) to draft, validate,
and (only with explicit human approval) publish articles to blog/posts.json
and optionally sync to Supabase.
"""

import argparse
import datetime
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DRAFTS_DIR = ROOT / "content-studio" / "drafts"
POSTS_JSON = ROOT / "blog" / "posts.json"

VALID_LANES = {
    "start-here": "Start Here",
    "in-their-corner": "In Their Corner",
    "the-work": "The Work",
    "ringside": "Ringside",
    "gives-back": "Gives Back",
}

ALLOWED_HTML_TAGS = {
    "p", "h2", "h3", "blockquote", "strong", "em", "b", "i", "ul", "ol", "li", "br", "a"
}

BANNED_PHRASES = [
    "elevate",
    "seamless",
    "unleash",
    "next-gen",
    "revolutionize",
    "quietly in use",
    "placeholder",
    "drive.google.com",
    "fc-82e4",
]


def validate_post(data: dict) -> list[str]:
    errors = []
    required = ["slug", "title", "dek", "lane", "category", "author_name", "body_html"]
    for field in required:
        if not data.get(field) or not isinstance(data.get(field), str) or not data[field].strip():
            errors.append(f"Missing or empty required string field: {field}")

    slug = str(data.get("slug", ""))
    if not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", slug):
        errors.append(f"Invalid kebab-case slug: '{slug}'")

    lane = str(data.get("lane", ""))
    if lane not in VALID_LANES:
        errors.append(f"Invalid lane '{lane}'. Must be one of: {', '.join(VALID_LANES)}")

    if len(str(data.get("title", ""))) > 90:
        errors.append("Title exceeds 90 characters; tighten for editorial clarity")

    if len(str(data.get("dek", ""))) > 240:
        errors.append("Dek exceeds 240 characters; keep to 1-2 crisp sentences")

    # Em-dash and en-dash ban (non-negotiable)
    serialized = json.dumps(data, ensure_ascii=False)
    if "\u2014" in serialized or "\u2013" in serialized:
        errors.append("Contains forbidden em-dash or en-dash character; use hyphen, comma, or period")

    # Anti-slop and secret/Drive leak check
    lower_all = serialized.lower()
    for phrase in BANNED_PHRASES:
        if phrase in lower_all:
            errors.append(f"Contains banned/unsafe phrase: '{phrase}'")

    # HTML tag & attribute safety check
    body = str(data.get("body_html", ""))
    for tag in re.findall(r"</?([a-zA-Z0-9]+)(?:\s|>|/)", body):
        if tag.lower() not in ALLOWED_HTML_TAGS:
            errors.append(f"Disallowed HTML tag in body_html: <{tag}>")
    if re.search(r"on[a-z]+\s*=|javascript:", body, re.I):
        errors.append("Disallowed inline event handler or javascript: URI in body_html")

    # Evidence & rights check
    if "source_evidence" in data and not isinstance(data["source_evidence"], list):
        errors.append("source_evidence must be a list of verified URLs or content-studio record IDs")

    return errors


def cmd_new(args: argparse.Namespace) -> int:
    DRAFTS_DIR.mkdir(parents=True, exist_ok=True)
    lane = args.lane.lower().strip()
    if lane not in VALID_LANES:
        print(f"Error: invalid lane '{lane}'. Valid: {', '.join(VALID_LANES)}", file=sys.stderr)
        return 1

    draft_path = DRAFTS_DIR / f"{args.slug}.json"
    if draft_path.exists() and not args.force:
        print(f"Error: draft already exists at {draft_path} (use --force to overwrite)", file=sys.stderr)
        return 1

    draft = {
        "slug": args.slug,
        "title": args.title,
        "dek": args.dek,
        "lane": lane,
        "category": VALID_LANES[lane],
        "author_name": args.author,
        "published_at": None,
        "featured": False,
        "reading_time_minutes": args.minutes,
        "editorial_status": "pending_approval",
        "rights_cleared": False,
        "source_evidence": args.source or [],
        "body_html": args.body or "<p>Draft body text goes here.</p>",
    }

    draft_path.write_text(json.dumps(draft, indent=2) + "\n", encoding="utf-8")
    print(f"Created pending_approval draft: {draft_path.relative_to(ROOT)}")
    return 0


def cmd_validate(args: argparse.Namespace) -> int:
    target = Path(args.path)
    files = sorted(target.glob("*.json")) if target.is_dir() else [target]
    if not files:
        print(f"No JSON files found at {target}")
        return 1

    total_errors = 0
    for f in files:
        data = json.loads(f.read_text(encoding="utf-8"))
        items = data if isinstance(data, list) else [data]
        for idx, item in enumerate(items):
            errs = validate_post(item)
            label = f"{f.name}[{idx}]" if isinstance(data, list) else f.name
            if errs:
                total_errors += len(errs)
                print(f"FAIL {label}:")
                for e in errs:
                    print(f"  - {e}")
            else:
                print(f"PASS {label} ({item.get('slug')})")

    return 1 if total_errors else 0


def cmd_publish(args: argparse.Namespace) -> int:
    draft_path = Path(args.draft)
    if not draft_path.exists():
        print(f"Error: draft not found: {draft_path}", file=sys.stderr)
        return 1

    if not args.approved_by or not args.approved_by.strip():
        print("Error: --approved-by is required (builders cannot self-approve)", file=sys.stderr)
        return 1

    draft = json.loads(draft_path.read_text(encoding="utf-8"))
    if not draft.get("rights_cleared"):
        print("Error: draft has rights_cleared=false. Verify subject/guardian rights before publishing.", file=sys.stderr)
        return 1

    errs = validate_post(draft)
    if errs:
        print("Refusing to publish due to validation errors:", file=sys.stderr)
        for e in errs:
            print(f"  - {e}", file=sys.stderr)
        return 1

    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    published = {
        "slug": draft["slug"],
        "title": draft["title"],
        "dek": draft["dek"],
        "lane": draft["lane"],
        "category": draft["category"],
        "author_name": draft["author_name"],
        "published_at": draft.get("published_at") or now_iso,
        "featured": bool(args.featured or draft.get("featured", False)),
        "reading_time_minutes": int(draft.get("reading_time_minutes") or 3),
        "editorial_status": "published",
        "approved_by": args.approved_by.strip(),
        "body_html": draft["body_html"],
    }

    existing = json.loads(POSTS_JSON.read_text(encoding="utf-8")) if POSTS_JSON.exists() else []
    by_slug = {p["slug"]: p for p in existing if isinstance(p, dict) and p.get("slug")}
    if published["featured"]:
        for p in by_slug.values():
            p["featured"] = False
    by_slug[published["slug"]] = published
    merged = sorted(by_slug.values(), key=lambda p: p.get("published_at") or "", reverse=True)
    POSTS_JSON.write_text(json.dumps(merged, indent=2) + "\n", encoding="utf-8")
    print(f"Published '{published['slug']}' to blog/posts.json (approved by {published['approved_by']})")

    if args.sync_supabase:
        service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
        supabase_url = os.environ.get("SUPABASE_URL", "https://cyxdevcjycmffhmwxojh.supabase.co").strip()
        if not service_key:
            print("Warning: SUPABASE_SERVICE_ROLE_KEY not set; skipped Supabase sync.", file=sys.stderr)
            return 0
        payload = {
            "slug": published["slug"],
            "title": published["title"],
            "dek": published["dek"],
            "body_html": published["body_html"],
            "category": published["lane"],
            "author_name": published["author_name"],
            "published_at": published["published_at"],
            "featured": published["featured"],
            "metadata": {
                "reading_time_minutes": published["reading_time_minutes"],
                "approved_by": published["approved_by"],
            },
        }
        req = urllib.request.Request(
            f"{supabase_url}/rest/v1/future_champs_corner_posts?on_conflict=slug",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "apikey": service_key,
                "Authorization": f"Bearer {service_key}",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            print(f"Synced to Supabase (HTTP {resp.status})")

    return 0


def cmd_list(_args: argparse.Namespace) -> int:
    print("=== PUBLISHED (blog/posts.json) ===")
    if POSTS_JSON.exists():
        for p in json.loads(POSTS_JSON.read_text(encoding="utf-8")):
            print(f"  [published] {p['slug']} | {p['category']} | {p['title']}")
    print("\n=== DRAFTS (content-studio/drafts/) ===")
    if DRAFTS_DIR.exists():
        for f in sorted(DRAFTS_DIR.glob("*.json")):
            d = json.loads(f.read_text(encoding="utf-8"))
            print(f"  [{d.get('editorial_status', 'draft')}] {d.get('slug')} | rights={d.get('rights_cleared')} | {d.get('title')}")
    else:
        print("  (none)")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Future Champs - The Corner AI-Agent Blog CLI")
    sub = parser.add_subparsers(dest="command", required=True)

    p_new = sub.add_parser("new", help="Create a new pending_approval draft")
    p_new.add_argument("--slug", required=True)
    p_new.add_argument("--title", required=True)
    p_new.add_argument("--dek", required=True)
    p_new.add_argument("--lane", required=True, choices=list(VALID_LANES.keys()))
    p_new.add_argument("--author", default="Future Champs Editorial Desk")
    p_new.add_argument("--minutes", type=int, default=3)
    p_new.add_argument("--source", action="append", help="Verified source URL or record ID")
    p_new.add_argument("--body", default="")
    p_new.add_argument("--force", action="store_true")
    p_new.set_defaults(func=cmd_new)

    p_val = sub.add_parser("validate", help="Validate a draft JSON or blog/posts.json")
    p_val.add_argument("path")
    p_val.set_defaults(func=cmd_validate)

    p_pub = sub.add_parser("publish", help="Publish a validated, rights-cleared draft with human approval")
    p_pub.add_argument("draft")
    p_pub.add_argument("--approved-by", required=True, help="Human approver name (e.g. 'Glenn Singleton Jr.')")
    p_pub.add_argument("--featured", action="store_true")
    p_pub.add_argument("--sync-supabase", action="store_true")
    p_pub.set_defaults(func=cmd_publish)

    p_list = sub.add_parser("list", help="List published posts and pending drafts")
    p_list.set_defaults(func=cmd_list)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
