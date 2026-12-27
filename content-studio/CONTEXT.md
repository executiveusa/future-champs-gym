# Content Studio — ICM Stage Contract (`content-studio/CONTEXT.md`)

**Job:** Turn raw boxing footage stored on Google Drive into verified, owner-reviewed Future Champs (and partner Barron's Boxing) documentary Shorts, `duo` comparisons, and editorial media records.

## Inputs
- **Raw Footage (Google Drive, read-only masters):**
  - Nomad Boxing Club: `1G3MUd8wWztOefuJex32AFnMe46IyJpR_`
  - Barron's Boxing: `1R7WQBPofgB8xEW4q42vG5RWg-6_2ndHd` (cataloged in [`barrons-boxing-intake.md`](./barrons-boxing-intake.md))
- **Brand & Motion Factory:**
  - [`../brand-kit/07_MOTION/HYPERFRAMES_PIPELINE.md`](../brand-kit/07_MOTION/HYPERFRAMES_PIPELINE.md)
  - [`../brand-kit/07_MOTION/shorts-wordmark-outro.html`](../brand-kit/07_MOTION/shorts-wordmark-outro.html)
  - [`../brand-kit/07_MOTION/vegas-fight-bell.wav`](../brand-kit/07_MOTION/vegas-fight-bell.wav)

## Process
1. Inventory & deduplicate raw Drive files into a markdown intake record in `content-studio/`.
2. Transcribe speaker audio verbatim (`faster-whisper`) and select the strongest human story arc.
3. Edit & finish via `ffmpeg` (`-16 LUFS` / `-2 dBTP`, H.264 High@4.1) and **HeyGen HyperFrames** (`npx hyperframes@0.10.75`, including `duo` rig and `reverse-any-video` templates).
4. Generate a `3×3` visual QA contact sheet and inspect every frame before uploading.

## Outputs & Human Approval Gate
- **Work-In-Progress Review Previews (Upload here first for full-res viewing):**
  - Drive Folder `Review Previews — Work In Progress`: `1dKh9fjO95GhCHBg9YDBVUydAq7ZUBgWH`
- **Final Approved Clips (Only after Glenn & subject/guardian sign-off):**
  - Future Champs: `1mPgN0g0-qFJVVVe2XMzFo1vsxrQy7qX7`
  - Barron's Boxing: `1lWysWnQ9WkFG-c9GTFmo77haCmpbxNNR`

**Human Check:** Nothing moves from `Review Previews — Work In Progress` to `Final Approved Clips` or public `watch/videos.json` without explicit owner approval.
