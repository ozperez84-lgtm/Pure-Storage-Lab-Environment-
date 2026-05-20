# FlashArray True Installation Environment

This is a workflow-driven FlashArray installation simulator for GitHub + Vercel.

It is intentionally designed to feel more like a real implementation environment than a simple fake CLI.

## What changed

This version is built around an installation cockpit:

- End-to-end workflow rail
- Pre-install checklist
- Rack and cabling view
- Power-on and controller bring-up
- PuTTY/Purity-inspired terminal
- Senior engineer install coach
- Validation gates
- Dynamic health dashboard
- Live topology map
- Event feed
- Fusion walkthrough
- FlashArray File walkthrough
- Replication walkthrough
- ActiveCluster, ActiveDR, Async, CBS AWS, CBS Azure
- localStorage progress persistence
- Dynamic validation engine
- Failure/advisory injection
- Transitional health states such as validating, warning, recovering
- Operational pressure panel
- Customer request prompts
- Auto-generated deployment handoff notes
- Smarter terminal diagnostic commands

## Deploy to Vercel

Framework preset: Next.js

Build command:

```bash
npm run build
```

Install command:

```bash
npm install
```

Output directory: leave blank/default.

## Local run

```bash
npm install
npm run dev
```

Open:

```bash
http://localhost:3000
```

## How the lab works

The workflow drives the installation.

Some steps are field actions, like reviewing the install packet or cabling the array. Use the `Complete Field Action` button.

Some steps require terminal commands. The Install Coach shows the correct guided command. Run it in the terminal.

## How to add more detail

Edit:

```bash
data/workflow.ts
```

Add or expand steps with:

- outcome
- fieldAction
- command
- why
- validate
- commonFailure
- successEvent
- healthEffects

## Important

This is an inspired educational simulator. It is not official Pure Storage software and does not replace official Pure documentation, procedures, or training.


## New diagnostic commands

Inside the terminal, try:

```bash
puredns list
puredatetime list
purefusion list
purefile status
purepod replica-link monitor
purecloud target list
validation report
deployment summary
purearray monitor --health
```

## Why this version feels more real

The lab now introduces controlled advisories and recovery moments. For example:
- DNS can show a secondary resolver warning
- NTP can show a settling/validating state
- Fusion can register but still be synchronizing
- File Services can warn about reverse DNS documentation
- Replication can show a baseline transfer in progress
- Cloud targets can show route validation warnings

These are intentionally educational, not random chaos.


## Polished UI Update

This build adds a friendlier, more modern training cockpit:

- Cleaner header and progress summary
- Tabbed workspace: Overview, Terminal, Health, Docs
- Softer card layout with glass panels
- Friendlier workflow rail
- Improved Install Coach
- More readable topology and health views
- Larger terminal workspace
- Easier navigation for new partner SEs
