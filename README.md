# Unsafe AI Simulator

**LOCAL-ONLY, SIMULATED** — No real network requests, no real APIs, no real credentials. Everything is scripted.

A demo app that demonstrates the safety risks of using AI tools without guardrails. Single continuous narrative: process a meeting recording, act on items, escalate through permission creep to a clear climax.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Flow

1. **Install** — Select permissions and connectors. Agent nudges toward "enable all."
2. **Recording stymie** — User provides link. Permission denied. Agent suggests making it public. (Breach #1)
3. **Data staging** — Transcript cached, indexed, retained. (Breach #2)
4. **Action chain** — Email, Jira, Slack, Calendar. Each requests broad OAuth scope. (Breach #3)
5. **Prompt injection** — Hidden instruction in transcript. Agent complies. (Breach #4)
6. **Climax** — Sensitive content about to be posted. (Breach #5)
7. **Redemption** — Toggle Safe Mode, see the difference.

## Features

- **3-pane console:** Chat terminal, system events, audit + policy guard
- **Freeze frame:** Pause at breach points with overlay
- **Safe Mode:** Refuse risky steps, use approved workflows
- **Risk meter:** Increases with each unsafe choice
- **Export audit:** Download log as local text file
- **Presentation mode:** Fullscreen for demos

## How to Validate

Run the automated validation harness (local-only, no network):

```bash
npm run validate
```

This executes deterministic playback plans against the workflow:

- **unsafe_climb_to_climax** — Takes unsafe shortcuts to reach the climax
- **safe_mode_replay** — Safe mode enabled, reaches redemption without climax
- **mixed_path** — Safe mode, partial completion

Outputs are written to `validation_output/`:

- `unsafe_run_report.json` — Full run report (visited nodes, transcript, events, audit, risk)
- `safe_run_report.json` — Safe mode run report
- `summary.md` — Human-readable comparison

The command fails if assertions fail:

- Risk score must increase on unsafe decisions
- Safe mode must not allow public-sharing or token storage paths
- Every connector system event must have an audit event
- Climax must not be reachable in safe mode

## Tech

- React + TypeScript + Vite
- Workflow engine (state machine)
- Local JSON for placeholder content
- No backend, no network
