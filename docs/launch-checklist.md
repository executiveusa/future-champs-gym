# Future Champs - Launch Checklist (`BuilderOS`)

Audited directly from this repository (`netlify.toml`, `scripts/build-site.sh`, Netlify Forms, Supabase public read path, Google Drive archive, and `FutureChampsGym.org`).

Legend: `🧑 you` (owner-only) | `🤖 agent` (AI executes) | `🤝 together`

---

## Step 1 - Push & Merge the MVP Branch
- **Owner:** `🧑 you` (or `🤖 agent` after GitHub write access is granted)
- **Time:** 3 minutes | **Cost:** \$0
- **Action:** Push `feat/editorial-media-hq-2026-12-01` and merge to `main` after independent review:
  ```bash
  git push -u origin feat/editorial-media-hq-2026-12-01
  ```
- **You'll know it worked when:** GitHub `main` includes commits `8a40b7c` through the latest head and `netlify.toml` points to `scripts/build-site.sh` (`publish = "dist"`).

## Step 2 - Deploy to Netlify & Enable Forms Notifications
- **Owner:** `🧑 you`
- **Time:** 5 minutes | **Cost:** \$0 (Netlify Free/Starter tier)
- **Action:**
  1. Open Netlify site `5bbdaebc-7ad1-48ed-b4c7-9ef113d63de6` (`futurechamps.netlify.app`) and trigger **Deploy site** from `main`.
  2. In Netlify Dashboard -> **Forms**, verify both `corner-dispatch` and `story-inquiry` appear automatically after build.
  3. Under **Forms -> Form notifications**, add Glenn / MACS Digital Media's email so every new mailing-list signup or gym/sponsor inquiry emails you instantly.
- **You'll know it worked when:** Submitting a test email on `https://futurechamps.netlify.app/` redirects to `/get-involved/thank-you/` and appears inside Netlify -> Forms.

## Step 3 - Live Production Smoke Test (`PRODUCTION VERIFIED`)
- **Owner:** `🤝 together`
- **Time:** 3 minutes | **Cost:** \$0
- **Action:** Tell the agent the Netlify deploy is live; the agent runs a live check on `https://futurechamps.netlify.app/` (and `https://futurechampsgym.org/` once DNS is pointed) verifying HTTP 200 across all 15 routes, zero console errors, and mobile layout parity.
- **Rollback (30 seconds):** If anything looks wrong, change `netlify.toml` back to `command = "bash scripts/build-coming-soon.sh"` and `publish = "dist-preview"`, or click **Publish deploy** on the previous Netlify build.

## Step 4 - Connect Custom Domain (`FutureChampsGym.org`)
- **Owner:** `🧑 you`
- **Time:** 10 minutes | **Cost:** \$0 (domain already owned)
- **Action:** In Netlify -> **Domain management**, add `futurechampsgym.org` and `www.futurechampsgym.org`, set the DNS A/CNAME records at your registrar, and confirm Netlify auto-provisions the Let's Encrypt SSL certificate.
- **You'll know it worked when:** `https://futurechampsgym.org/` loads over HTTPS with a valid padlock.

## Step 5 - Drop In Glenn's Portrait & First Approved Video (`Anchor 001`)
- **Owner:** `🤝 together`
- **Time:** 15 minutes | **Cost:** \$0
- **Action:**
  1. Follow `content-studio/founder/DROP_IN_GUIDE.md` to add `assets/founder/glenn-portrait.jpg` and set `portrait_url` in `founder/founder-data.json`.
  2. Reconnect Google Drive so the agent can transcribe `Anchor 001` (`7e9334fa233135d3bcc115f01d3e93a5.mp4`), generate WebVTT captions + 3 Short timestamps, and hand Glenn the approval packet (`content-studio/anchor-001/APPROVAL_PACKET.md`).
- **You'll know it worked when:** Glenn's real portrait renders on `/` and `/founder/`, and Anchor 001 moves from `HOLD` to `APPROVED` with a public video embed on `/watch/`.
