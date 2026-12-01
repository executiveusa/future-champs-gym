# The Corner - AI-Agent Editorial Publishing Workflow

This document defines the exact contract for AI agents (Instinct, FirstMate, Hermes) to research, draft, fact-check, and stage editorial articles for **The Corner** (`/blog/`) while keeping founder **Glenn Singleton Jr.** as the final publication gate.

## Dual Publishing Architecture

The public blog (`/blog/index.html` and `/blog/post.html`) reads from two synchronized sources:

1. **Live Supabase feed (primary):** `future_champs_corner_posts` (public read-only anon key; writes require private service credentials in `backend/`).
2. **Static repository catalog (fallback & versioned archive):** `/blog/posts.json` (bundled into `dist/blog/posts.json` on every deploy).

When a slug exists in both, Supabase takes precedence so approved live edits publish immediately without requiring a full redeploy.

## Required Article Schema

Every AI-drafted article must conform to this JSON schema:

```json
{
  "slug": "kebab-case-unique-slug",
  "title": "Direct, concrete headline (max 70 chars, no em-dashes)",
  "dek": "One-to-two sentence journalistic summary (max 180 chars)",
  "lane": "start-here | in-their-corner | the-work | ringside | gives-back",
  "category": "Start Here | In Their Corner | The Work | Ringside | Gives Back",
  "author_name": "Future Champs Editorial Desk",
  "published_at": "YYYY-MM-DDTHH:MM:SSZ",
  "featured": false,
  "reading_time_minutes": 4,
  "editorial_status": "pending_approval",
  "source_evidence": [
    "https://verified-source-url-or-drive-record-id"
  ],
  "rights_cleared": true,
  "body_html": "<p>Sanitized semantic HTML using only p, h2, h3, blockquote, strong, em, ul, ol, li, a.</p>"
}
```

## Autonomous Agent Pipeline (4 Steps)

1. **Research & Evidence Check:** Gather only verified facts (official gym websites, approved transcripts from `content-studio/`, public news reporting, or Washington State records). Never invent fighter names, records, quotes, or youth details.
2. **Draft & Anti-Slop Pass:** Follow `AGENTS.md` copy doctrine (`human truth + concrete context + verified status + clear next step`). Zero em-dashes, zero generic motivational fluff, zero unverified claims.
3. **Stage for Approval:** Write the draft to `content-studio/drafts/<slug>.json` or insert into Supabase with `editorial_status = "pending_approval"`.
4. **Human Publish Gate:** Only after Glenn Singleton Jr. approves the draft does FirstMate/Hermes flip `editorial_status` to `"published"` (in Supabase and/or `/blog/posts.json`) and verify rendering on `/blog/post.html?slug=<slug>`.
