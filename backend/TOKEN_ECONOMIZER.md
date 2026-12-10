# TokenEconomizer — Private Agent Cost-Control Setup (`backend/`)

**Upstream:** [microsoft/TokenEconomizer](https://github.com/microsoft/TokenEconomizer) (MIT License)
**Purpose:** Reduce repeat token spend (`18%–31%` across sessions) for coding agents working repeatedly on `future-champs-gym` using three reversible mechanisms:
1. **Micro-skills:** Remembers verified repo facts (e.g., `bash scripts/build-site.sh`, Playwright `--disable-dev-shm-usage`, ICM paths) after 3 confirming sessions.
2. **Tool pruning:** Leaves unused tool definitions out after repeated unused sessions (reversible via `toolprune restore`).
3. **Loop guard:** Detects stuck failure loops and injects one redirect note; never terminates a turn on its own.

All learned state stays local in `~/.tokeneconomizer` — never committed to Git, zero API keys or credentials required.

## Install by Agent Host

Clone once outside this repository (so nothing enters `future-champs-gym` or public `dist/`):

```bash
git clone https://github.com/microsoft/TokenEconomizer.git ~/tools/TokenEconomizer
```

### 1. Hermes Agent (Classic CLI & One-Shot Runs)
```bash
mkdir -p ~/.hermes/plugins
ln -s ~/tools/TokenEconomizer/plugin/hermes ~/.hermes/plugins/tokeneconomizer
hermes plugins enable tokeneconomizer
hermes gateway restart
# Check status inside future-champs-gym:
~/.tokeneconomizer/bin/te --host hermes status
```

### 2. Antigravity CLI (`agy`)
```bash
cd ~/tools/TokenEconomizer
python3 scripts/build_plugin.py --out dist/marketplace
agy plugin install dist/marketplace/tokeneconomizer
# Check status inside future-champs-gym:
~/.tokeneconomizer/bin/te --host antigravity status
```

### 3. Claude Code
```bash
claude plugin marketplace add "$HOME/tools/TokenEconomizer"
claude plugin install tokeneconomizer@tokeneconomizer
# Inside Claude Code:
# /tokeneconomizer:status
# /tokeneconomizer:toolprune refresh-catalog
```

## Recommended Repo Settings
```bash
# Enable micro-skills on future-champs-gym once you have 3+ sessions:
~/.tokeneconomizer/bin/te config set microskills=on
# Inspect what it learned or revert pruned tools anytime:
~/.tokeneconomizer/bin/te status
~/.tokeneconomizer/bin/te microskills
~/.tokeneconomizer/bin/te toolprune restore
```

## Governance & Privacy Boundary
- `backend/` is excluded from public `dist/` by `scripts/build-site.sh`.
- Never commit `~/.tokeneconomizer` logs or session transcripts into this repository.
- TokenEconomizer never bypasses Glenn's human approval gate for publishing.
