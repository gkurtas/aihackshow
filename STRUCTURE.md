# Unsafe AI Simulator — File Structure

```
unsafe-ai-simulator/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
├── README.md
│
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── vite-env.d.ts
│   │
│   ├── components/
│   │   ├── Watermark.tsx           # "SIMULATION — NO LIVE SYSTEMS"
│   │   ├── InstallerWizard.tsx     # Phase 1: permissions + connectors
│   │   ├── Console.tsx             # 3-pane layout wrapper
│   │   ├── ChatTerminal.tsx        # Pane 1: IDE/chat
│   │   ├── SystemEventsPanel.tsx   # Pane 2: fake connector activity
│   │   ├── AuditPolicyPanel.tsx    # Pane 3: breaches, safe alternatives
│   │   ├── FreezeFrameOverlay.tsx  # Pause overlay
│   │   ├── RiskMeter.tsx           # Visual risk indicator
│   │   └── PresentationControls.tsx # Next beat, reset, fullscreen
│   │
│   ├── workflow/
│   │   ├── types.ts                # Node, Transition, Phase types
│   │   ├── engine.ts                # State machine engine
│   │   └── graph.ts                # Node/transition definitions
│   │
│   ├── content/
│   │   ├── transcript.json         # Dummy transcript
│   │   ├── actionItems.json        # Extracted actions
│   │   └── injectedInstruction.json # Prompt injection snippet
│   │
│   ├── pages/
│   │   ├── InstallPage.tsx
│   │   └── ConsolePage.tsx
│   │
│   └── state/
│       └── useDemoStore.ts         # Local state, no network
```
