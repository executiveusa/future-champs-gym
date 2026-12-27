# Future Champs — ICM Workspace Map (`CONTEXT.md`)

This repository follows **Interpretable Context Methodology (ICM)** (`RinDig/icm-architect`): numbered folders carry stage order, `CONTEXT.md` files carry folder contracts, and factory reference material stays strictly separated from run outputs and the public `dist/` web bundle.

## Factory vs. Product Split

| Layer | Location | Role |
| --- | --- | --- |
| **Catalog / Entry** | `CLAUDE.md`, `AGENTS.md`, `CONTEXT.md`, `ICMR.yaml` | Identity, constitution, routing, and canonical Drive links |
| **Factory (Stable Reference)** | `03_BRAND/`, `brand-kit/`, `05_EXPERIENCE/`, `design/`, `backend/` | Logos, Round 8 font, color tokens, HyperFrames pipeline, agent contracts |
| **Product (Public Web Shell)** | `index.html`, `blog/`, `watch/`, `fighters/`, `gyms-and-corners/`, `coaches/`, `founder/`, `our-story/`, `events/`, `about/`, `get-involved/` | Public static site compiled into `dist/` via `bash scripts/build-site.sh` |
| **Working Studio & Records** | `content-studio/`, `00_CONTEXT/`, `07_VERIFY/`, `08_RELEASE/`, `wiki/` | Intake catalogs, verification evidence, release/rollback logs |

## Canonical Google Drive Folders (Raw & Master Media — Never Stored in Git)
- **Nomad Boxing Club (Fists of Fury 2):** `1G3MUd8wWztOefuJex32AFnMe46IyJpR_`
- **New Footage Barron's Boxing:** `1R7WQBPofgB8xEW4q42vG5RWg-6_2ndHd`
- **Review Previews (Work In Progress — large MP4 review):** `1dKh9fjO95GhCHBg9YDBVUydAq7ZUBgWH`
- **Final Approved Clips (`future-champs-gym`):** `1mPgN0g0-qFJVVVe2XMzFo1vsxrQy7qX7`
- **Final Approved Clips (`barrons-boxing-workspace`):** `1lWysWnQ9WkFG-c9GTFmo77haCmpbxNNR`

## Sibling ICM Workspace
- **Barron's Boxing:** `executiveusa/barrons-boxing-workspace` (already structured with `CLAUDE.md`, `CONTEXT.md`, `icm/`, `_shared/`, `_templates/`). Both repos share raw footage from `1R7WQBPofgB8xEW4q42vG5RWg-6_2ndHd` and emit final approved cuts to their respective Drive folders above.
