# ExecutiveAI — AI Chief of Staff

**Live Demo:** [executive-ai.vercel.app](https://executive-ai.vercel.app)

What if every executive had a Chief of Staff powered by AI? ExecutiveAI is a 5-agent pipeline that ingests meeting transcripts, emails, and Slack threads and produces a one-page executive briefing in under 15 seconds — surfacing risks with delta signals, framing decisions, mapping stakeholder sentiment, and tracking follow-ups.

Built as a portfolio project demonstrating the Chain-of-Agents orchestrator pattern (Chapter 7) and the cognitive loop architecture (Chapter 8) from *30 Agents Every AI Engineer Must Build*.

---

## Why This Exists

Executives spend 4-6 hours per week reading meeting summaries, chasing action items, and trying to synthesize signals from across their organization. A great Chief of Staff does this in 20 minutes because they know what to look for: the risk that escalated since last week, the stakeholder relationship that's fraying, the decision that's blocking three other things.

This project builds that capability in software. The design principle: **each agent owns one cognitive task and passes structured output to the next**. The briefing is synthesized from agent outputs, not from the raw text — so the final result reflects actual intelligence extraction, not summarization.

---

## Architecture

### Agent Pipeline

```
Raw Input (transcripts, emails, Slack)
         │
         ▼
┌─────────────────────┐
│   Meeting Agent     │  Extracts decisions, action items, blockers, open questions
└─────────┬───────────┘
          │
    ┌─────┴─────┐  ← Parallel execution (both depend only on Meeting Agent output)
    ▼           ▼
┌────────┐ ┌────────────┐
│ Risk   │ │Stakeholder │  Risk: severity + delta signals  |  Stakeholder: sentiment + escalation risk
│ Agent  │ │  Agent     │
└────┬───┘ └─────┬──────┘
     └─────┬─────┘
           ▼
┌──────────────────────┐
│   Decision Agent     │  Frames decisions, recommends priority order, extracts follow-ups
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│ Executive Briefing   │  Synthesizes all agent outputs into the canonical one-page briefing
│      Agent           │
└──────────────────────┘
```

### The Canonical Briefing Schema

The briefing output schema was designed first, before writing a single agent. Every agent's output shape was designed backward from what the briefing needs:

```json
{
  "week": "Jun 9-13 2025",
  "executiveSummary": "3-4 sentences. What happened, what is at risk, what needs a decision.",
  "deliveryConfidence": 72,
  "keyInsight": "The one thing the exec most needs to know — the signal buried in the noise",
  "topRisks": [
    {
      "risk": "Launch delay: Stripe API dependency",
      "severity": "HIGH",
      "delta": "+likelihood since last week",
      "source": "Engineering standup Jun 11",
      "detail": "Stripe cannot fix API issue until Thursday. One-week slip to July 22nd near-certain."
    }
  ],
  "decisions": [
    {
      "decision": "Approve horizontal scaling vs infra migration",
      "owner": "CTO",
      "due": "Wed EOD",
      "urgency": "CRITICAL",
      "recommendation": "Approve horizontal scaling. $45K in credits. Migration risk too high pre-launch."
    }
  ],
  "stakeholders": [
    {
      "team": "Marketing",
      "sentiment": "NEGATIVE",
      "signal": "Third push notification this week, $80K media placement at risk",
      "escalationRisk": true
    }
  ],
  "followUps": [...],
  "hoursSaved": 3.5,
  "meetingsSummarized": 2,
  "decisionsTracked": 3,
  "followUpsAutomated": 6
}
```

The `delta` field on risks is the Chief of Staff signal — it surfaces not just what the risk is, but how it has changed. A risk at the same level is monitoring. A risk that has escalated is a conversation the exec needs to have today.

The `keyInsight` is the most important field. It is what a great Chief of Staff would whisper to the exec walking into the boardroom — specific, non-obvious, and actionable. Not a summary of what happened. The signal buried in the noise.

---

## Key Design Decisions

**Why design the output schema first?**
Every agent's extraction logic was designed backward from what the briefing needed. This prevents the common failure mode where agents produce rich output that does not compose into anything useful downstream. Schema-first design forces clarity on what each agent is actually for.

**Why parallel execution for Risk and Stakeholder agents?**
Both agents depend only on Meeting Agent output, not on each other. Running them in parallel with `Promise.all` reduces end-to-end latency without any architectural tradeoff. This is the same principle behind the Chain-of-Agents orchestrator pattern — identify dependencies, parallelize where the dependency graph allows it.

**Why five separate agents instead of one large prompt?**
Each agent has a single cognitive responsibility. The Meeting Agent does not try to assess sentiment. The Risk Agent does not try to frame decisions. This separation means each agent can be prompted precisely for its task, evaluated independently, and replaced without touching the others. It also makes the execution trace meaningful — you can see exactly which agent surfaced which signal.

**Why a cognitive loop architecture?**
The system mirrors the perception-reasoning-action loop from Chapter 8: perception is the raw text input, reasoning is the five-agent pipeline, and action is the briefing delivered to the executive. Each agent both consumes and produces structured intelligence — the system does not just retrieve and format, it extracts, composes, and synthesizes.

**Why structured JSON output at every stage?**
Every agent returns typed JSON, not prose. This means downstream agents consume structured data, not text they need to re-parse. It also means the frontend can render each panel independently without any additional parsing logic. Type safety from model output to UI.

---

## Demo Scenarios

Three pre-loaded scenarios, each showcasing a different agent's capability:

| Scenario | Tag | What to Watch |
|----------|-----|---------------|
| Q3 Launch at Risk | Risk Agent showcase | Delta signal on Stripe dependency. Decision Agent frames three calls leadership needs by Thursday. |
| Roadmap Prioritization Conflict | Stakeholder Agent showcase | Stakeholder Agent maps Sales vs Engineering misalignment. $2.1M pipeline vs $1.4M ARR churn risk framed as a CEO decision. |
| Board Prep Sprint | Briefing Agent at full capacity | Four simultaneous workstreams. Key Insight surfaces the P0 pattern as the board-level risk, not the individual incidents. |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| AI | OpenAI GPT-4o-mini |
| Agent pattern | Chain-of-Agents orchestrator with parallel execution |
| Input | Paste text or upload .txt / .md files |
| Deployment | Vercel |
| Language | TypeScript |

---

## Data Persistence

ExecutiveAI uses an **in-memory store** that persists for the duration of the server session. This means:

- Approval queue decisions, decision history, and timeline snapshots survive across browser refreshes within the same server session
- Data resets on server cold start (Vercel serverless cold starts between idle periods)
- Outcome updates via the Decision Memory "Update outcome" button call `/api/decisions PATCH` and write to the server-side store — they are not client-only

This is intentional for a portfolio demo. In production, the store would be replaced with a database (Postgres, Redis, or similar) with a one-line change to the store module — the API routes and component logic would not change.

---



```bash
# 1. Clone and install
git clone https://github.com/rahulreddyutd/executive-ai
cd executive-ai
npm install

# 2. Add your OpenAI key
cp .env.local.example .env.local
# Add your OPENAI_API_KEY

# 3. Run
npm run dev
# Open http://localhost:3000
```

**Required:**
- `OPENAI_API_KEY` — powers all five agents

---

## What This Demonstrates

**For Senior AI PM roles:**
- Product thinking: schema-first design, output designed backward from user need
- Architecture decisions with clear rationale (parallel vs sequential, structured vs prose output)
- Understanding of multi-agent coordination as a product pattern, not just a technical one
- ROI framing: hours saved, decisions tracked, follow-ups automated

**For Senior AI ML Engineer roles:**
- Chain-of-Agents orchestrator implementation in TypeScript
- Structured JSON output enforcement at every agent boundary
- Parallel agent execution with `Promise.all`
- Typed data flow from model output through API to frontend rendering

---

## Related Projects

- **[RegulatedAI](https://regulated-ai.vercel.app)** — Financial advisory and legal intelligence platform with compliance-by-architecture. FINRA Rule 2111, Reg BI, citation verification, human approval workflow.

---

Built by [Rahul Reddy](https://www.linkedin.com/in/rahulreddypuchakayala/) | AI/ML Engineer at Capital One | [GitHub](https://github.com/rahulreddyutd)
