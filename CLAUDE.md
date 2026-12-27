# Future Champs — ICM Entry Router (`CLAUDE.md`)

**What this is:** Public media headquarters and private agent/content-studio workspace for **Future Champs** (Seattle / Pacific Northwest boxing documentary & editorial publication focused on young and beginning fighters).

**Governing Constitution:** Read [`AGENTS.md`](./AGENTS.md) before changing anything.

## Where To Go (Walk-Test Routing Table)

| If your task is... | Read first |
| --- | --- |
| Current project truth, status, or blockers | [`00_CONTEXT/PROJECT_STATE.md`](./00_CONTEXT/PROJECT_STATE.md) |
| Workspace map, stages, and Drive source-of-truth links | [`CONTEXT.md`](./CONTEXT.md) + [`ICMR.yaml`](./ICMR.yaml) |
| Brand logos, colors, Round 8 font, social banners, Boxing & Beignets | [`brand-kit/CONTEXT.md`](./brand-kit/CONTEXT.md) |
| Video editing, HyperFrames, `duo`, captions, Drive review/approval | [`content-studio/CONTEXT.md`](./content-studio/CONTEXT.md) + [`brand-kit/07_MOTION/HYPERFRAMES_PIPELINE.md`](./brand-kit/07_MOTION/HYPERFRAMES_PIPELINE.md) |
| Public website HTML/CSS/JS or build bundle | `index.html`, `assets/future-champs.css`, `scripts/build-site.sh` |
| Private Instinct / FirstMate / Hermes backend | [`backend/CONTEXT.md`](./backend/CONTEXT.md) |
| Durable session history & handoffs | [`wiki/AGENT_LOG.md`](./wiki/AGENT_LOG.md) |

## Non-Negotiable Invariants
- Never commit raw video masters, secrets, or copyrighted private Drive text to Git.
- Never invent fighters, quotes, results, or AI-generated athletes.
- Never publish approval-gated youth footage without guardian permission and Glenn's approval.
- Never ship `brand-kit/`, `backend/`, `content-studio/`, `00_CONTEXT/`, or `wiki/` into public `dist/`.
