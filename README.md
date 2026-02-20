# Agent-Driven Campaign Optimizer

A demonstration of autonomous AI agents competing to optimize advertising campaigns in real-time.

## What This Demonstrates

- **Multi-agent orchestration**: Multiple AI agents proposing different optimization strategies
- **Autonomous decision-making**: Claude evaluates proposals and selects winners
- **Real-time adaptation**: Winning strategies auto-deploy and metrics update live
- **Full DevOps pipeline**: Git commits → Vercel deployment → Live dashboard

## Architecture

```
┌─────────────────────────────────────────────┐
│           Campaign Simulator                │
│  (Generates realistic ad campaign data)     │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         Strategy Agents (3-5)               │
│  • Budget Optimizer                         │
│  • Audience Targeter                        │
│  • Creative Swapper                         │
│  • Bid Strategist                           │
│  • Schedule Optimizer                       │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│       Decision Engine (Claude)              │
│  Evaluates proposals, picks winner          │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         Metrics Calculator                  │
│  Applies winning strategy, measures ROI     │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         Dashboard (Vercel)                  │
│  • Real-time metrics                        │
│  • Agent leaderboard                        │
│  • Strategy history                         │
│  • Performance visualization                │
└─────────────────────────────────────────────┘
```

## Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Next.js 14 (App Router)
- **AI**: Claude (via Anthropic SDK)
- **Deployment**: Vercel
- **Version Control**: Git + GitHub
- **Styling**: Tailwind CSS
- **Charts**: Recharts

## Quick Start

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to see the dashboard.

## How It Works

1. **Campaign starts**: Simulated ad campaign with initial metrics (CTR, CPC, ROAS, etc.)
2. **Agents propose**: Each agent analyzes current performance and suggests a strategy
3. **Claude decides**: Evaluates all proposals and picks the most promising one
4. **Strategy deploys**: Winning approach is applied to the campaign
5. **Metrics update**: Dashboard shows performance improvement in real-time
6. **Repeat**: Cycle continues every 30 seconds

## Agent Strategies

Each agent has a different optimization focus:

- **Budget Optimizer**: Reallocates spend across channels
- **Audience Targeter**: Refines demographic targeting
- **Creative Swapper**: Tests different ad creatives
- **Bid Strategist**: Adjusts bidding strategy (CPM vs CPC vs CPA)
- **Schedule Optimizer**: Shifts ad delivery by time of day

## Demo Features

✅ Autonomous multi-agent competition
✅ Claude-powered decision making
✅ Real-time performance metrics
✅ Agent leaderboard (who's winning?)
✅ Strategy history timeline
✅ Auto-commits to GitHub
✅ One-click Vercel deployment

---

Built with OpenClaw + Claude to demonstrate autonomous agent orchestration.
