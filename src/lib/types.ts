// ─── Core output schema (designed backward from briefing needs) ────────────────

export interface AgentStep {
  agent: string;
  role: string;
  status: "running" | "done" | "error";
  output?: string;
  durationMs?: number;
  timestamp: string;
}

export interface RiskItem {
  risk: string;
  category: "schedule" | "budget" | "dependency" | "capacity" | "strategic";
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  delta?: string;        // "+15% since last week" — the Chief of Staff signal
  owner?: string;
  source: string;        // which meeting/email surfaced this
  detail: string;
}

export interface Decision {
  decision: string;
  owner: string;
  status: "OPEN" | "PENDING" | "DECIDED" | "ESCALATED";
  due: string;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  context: string;
  recommendation: string;
  priority: "P1" | "P2" | "P3";
}

export interface StakeholderSentiment {
  team: string;
  role: string;
  sentiment: "POSITIVE" | "NEUTRAL" | "CONCERNED" | "NEGATIVE";
  signal: string;        // what evidence drove this reading
  confidence: number;    // 0-1
  escalationRisk: boolean;
}

export interface FollowUp {
  action: string;
  owner: string;
  due: string;
  source: string;        // which meeting/email it came from
  blocking?: string;     // what decision or workstream this blocks
}

export interface ActionItem {
  action: string;
  owner: string;
  due: string;
}

// ─── The canonical briefing output schema ────────────────────────────────────

export interface ExecutiveBriefing {
  week: string;
  executiveSummary: string;
  deliveryConfidence: number;   // 0-100, overall program health
  meetingsBurden: number;       // estimated hours/week in meetings
  topRisks: RiskItem[];
  decisions: Decision[];
  stakeholders: StakeholderSentiment[];
  followUps: FollowUp[];
  keyInsight: string;           // the one thing the exec most needs to know
  // ROI metrics
  hoursSaved: number;
  meetingsSummarized: number;
  decisionsTracked: number;
  followUpsAutomated: number;
}

export interface AnalysisResult {
  steps: AgentStep[];
  briefing: ExecutiveBriefing | null;
  processingTimeMs: number;
  inputWordCount: number;
}

// ─── Preset scenarios ─────────────────────────────────────────────────────────

export interface Preset {
  id: string;
  label: string;
  tag: string;
  tagColor: string;
  narrative: string;   // what to watch for — the PM framing sentence
  context: string;
}

export const PRESETS: Preset[] = [
  {
    id: "q3-launch",
    label: "Q3 Launch at Risk",
    tag: "Risk Agent showcase",
    tagColor: "#ef4444",
    narrative: "Engineering flagged a Stripe dependency slip that could push the launch 2 weeks and expose $80K in media spend. Watch the Risk Agent detect the delta and the Decision Agent surface the three calls leadership needs to make by EOD Thursday.",
    context: `WEEKLY SYNC — Q3 LAUNCH READINESS
Date: Monday standup, Product & Engineering

Sarah (VP Product): Quick status check before the board deck. Where are we on the Q3 launch?

Marcus (Engineering Lead): Honestly, we're behind. The payment integration from Stripe is delayed — their API changes broke our staging environment last Thursday. We lost 3 days. Team is working weekends but I'm not confident we hit the July 15th date.

Sarah: How much of a slip are we talking?

Marcus: Best case one week, worst case two. Depends on whether Stripe's support team gets back to us today.

Priya (PM): I've already pushed back to marketing twice. If we slip again they're going to escalate to David. They already bought media placements for the 15th.

Sarah: What's the marketing budget exposure if we slip?

Priya: Around $80K in non-refundable placements. We'd lose that regardless.

Marcus: There's also the AWS credits situation — our current architecture won't handle Black Friday load. I flagged this in the April retro and it's still unresolved. We need a decision on whether to scale horizontally or migrate to the new infra by end of this week or we're locked in.

David (CTO, joining late): What did I miss?

Sarah: Stripe dependency putting us at risk for July 15th. Up to 2 week slip possible. $80K media exposure. And Marcus has an architecture decision that needs a call this week.

David: Marcus, give me a recommendation by EOD Wednesday. Sarah, loop in finance on the media exposure. Priya, draft two launch scenarios — on-time with reduced scope, and full scope two weeks late. Present both to me Thursday.

Action items:
- Marcus: Architecture recommendation by Wed EOD
- Priya: Two launch scenarios by Thursday
- Sarah: Loop in finance re: $80K exposure
- All: Stripe escalation status update by Tuesday noon

FOLLOW-UP EMAIL — Monday 4pm
From: Marcus Chen
To: Sarah, David

Stripe got back to us. They can't fix the API issue until next Thursday at earliest. That makes a one-week slip almost certain. I'm recommending we formally move the launch to July 22nd and communicate proactively to marketing by tomorrow morning. The alternative — cutting the payment flow entirely for launch — is a non-starter given the revenue impact.

I've drafted the architecture recommendation for AWS. TL;DR: horizontal scaling is the right call but requires $45K in additional credits this quarter. Need sign-off from finance to proceed.`
  },
  {
    id: "roadmap-conflict",
    label: "Roadmap Prioritization Conflict",
    tag: "Stakeholder Agent showcase",
    tagColor: "#f59e0b",
    narrative: "Three teams are pulling the roadmap in different directions — Sales has committed $2.1M in pipeline to features Engineering hasn't agreed to build. Watch the Stakeholder Agent map the misalignment and the Decision Agent frame the CEO escalation with clear tradeoff options.",
    context: `ROADMAP REVIEW — Q4 PLANNING
Participants: Head of Product, Sales, Engineering, Customer Success

Jennifer (Head of Product): We need to finalize Q4 priorities by Friday. I have three different lists from three different teams and they don't overlap.

Tom (Sales): Enterprise pipeline depends on SSO and advanced permissions. I've got $2.1M in deals that won't close without it. I told those customers Q4 delivery. That was six weeks ago.

Rachel (Engineering): Tom, I appreciate the pipeline pressure but SSO is a 6-week build minimum. If we start now we finish mid-November. That's not Q4 delivery, that's holiday freeze territory.

Tom: Then we need to start now. Today.

Rachel: We can't. The data pipeline migration is already in flight. We have three engineers on that full time through October. If I pull them we break existing customers.

Jennifer: What's the customer success view?

Lisa (Customer Success): I have 14 accounts threatening churn if we don't ship the reporting improvements by September 30th. That's $1.4M ARR at risk. None of those accounts care about SSO, they need better analytics.

Jennifer: So we have $2.1M in new pipeline requiring SSO, $1.4M ARR at risk requiring reporting, and a data migration that blocks both.

Rachel: Correct. And we have a team of 8 engineers. We can do one of these well or all of them poorly.

Tom: I need an answer to give my enterprise prospects by end of week.

Jennifer: Here's what I'm proposing: I'm escalating to the CEO. This is a resource allocation decision above my pay grade. I need her to choose between protecting existing ARR and closing new pipeline. I'll have a recommendation ready by Thursday with scenarios.

Action items:
- Jennifer: CEO briefing doc with three scenarios by Thursday
- Rachel: Detailed capacity plan for each scenario by Wednesday
- Tom: Hold enterprise prospects at current stage, no new commitments
- Lisa: Identify the two highest-churn-risk accounts for executive outreach

SLACK — #product-eng (Tuesday)
Tom: Just got off a call with Acme. They're threatening to walk if we don't confirm SSO by Friday. This is now a $800K deal at immediate risk.
Rachel: Tom I need you to stop making commitments we haven't agreed to. This is the third time this month.
Jennifer: Taking this offline. Tom and Rachel — my office at 3pm today.

FOLLOW-UP NOTE — Jennifer to CEO
The Q4 roadmap conflict has escalated. Short version: Sales has committed $2.1M in pipeline to features Engineering says require 6-8 weeks they don't have. Customer Success has $1.4M ARR at churn risk requiring a competing priority. The data migration (required for system stability) blocks both. I need 30 minutes Thursday to walk you through three scenarios and get a call on which direction to prioritize. This can't wait until the monthly.`
  },
  {
    id: "postmortem",
    label: "Board Prep Sprint",
    tag: "Briefing Agent at full capacity",
    tagColor: "#8b5cf6",
    narrative: "Three days before a board meeting, four workstreams are active simultaneously — a P0 incident, a major customer at churn risk, an unresolved resource decision, and a fundraising update. Watch the Briefing Agent synthesize all of it into a single executive summary with a clear 'the one thing you need to know.'",
    context: `BOARD PREP — 72 HOURS OUT
Executive team standup, Thursday morning

CEO (Priya): Board is Sunday. I need a clean narrative. Where are the landmines?

CFO (James): Revenue is on track — $4.2M ARR, 118% of plan. The concern is burn rate. We pulled forward $340K in infrastructure spend for the AWS migration. Board will ask about the Q4 runway.

CTO (Alex): We had a P0 on Tuesday. 4 hours and 23 minutes of downtime for all enterprise customers. Root cause was a memory leak in the caching layer. Third P0 in 90 days. Acme Corp is threatening to invoke their SLA clause — that's $340K ARR and their CTO emailed Priya at 3am.

Priya: I'm handling Acme personally. Call tomorrow at 10am. James, what's our SLA credit exposure?

James: If all claims come in, $180K. We've budgeted $50K.

Head of Sales (Marcus): Pipeline is strong — $3.1M in qualified opportunities. But the SSO feature dependency is holding two enterprise deals worth $1.4M. Engineering says 6 weeks. We need a call on whether to staff up or push the deals.

Rachel (Engineering): Three P0s in 90 days is a pattern, not bad luck. I submitted a $45K observability tooling proposal 6 weeks ago. It's sitting with finance. If we don't fix the monitoring infrastructure we'll have a fourth P0 before the board meeting in Q4.

Priya: Rachel, resubmit that proposal today. James, emergency approval by EOD. I'm not going into another board meeting with this risk open.

James: Done.

Alex: For the board — I'd recommend we lead with the P0 facts proactively, show the root cause and remediation plan, and frame it as a monitoring investment story rather than a reliability crisis. The pattern is concerning but the fix is known and funded.

Priya: Agreed. I want a one-pager on the P0 pattern and remediation plan by Saturday noon.

CUSTOMER SUCCESS UPDATE — Thursday
14 accounts on churn watch. Top 2: Acme Corp ($340K, SLA breach risk) and Meridian Health ($210K, reporting feature dependency). Combined ARR at risk: $550K. Recommend executive outreach to both by Friday EOD.

FUNDRAISING NOTE — Thursday
Tier 1 VC partner meeting confirmed for Monday post-board. They want to see the ARR trajectory, retention metrics, and the AI roadmap. Deck needs the Q3 metrics locked by Saturday morning.

ACTION ITEMS — Board Prep
- Alex: P0 one-pager + remediation plan by Saturday noon
- Rachel: Resubmit $45K observability proposal today
- James: Emergency finance approval for observability tooling by EOD
- Marcus: No new SSO commitments until engineering capacity is resolved
- Priya: Acme call Friday 10am, Meridian outreach by Friday EOD
- All: Q3 metrics locked by Saturday 9am for deck finalization`
  }
];
