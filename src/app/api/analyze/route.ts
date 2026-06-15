import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import type { AgentStep, ExecutiveBriefing, RiskItem, Decision, StakeholderSentiment, FollowUp } from "@/lib/types";
import { addToApprovalQueue, addDecisionRecord, addWeekSnapshot } from "@/lib/store";

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// ─── Agent 1: Meeting Agent ───────────────────────────────────────────────────
// Extracts decisions, action items, blockers, and key exchanges from raw input

async function runMeetingAgent(context: string): Promise<string> {
  const openai = getOpenAI();
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: `You are the Meeting Intelligence Agent in an executive AI system. 
Your role: extract structured intelligence from meeting transcripts and emails.
Extract and return a concise JSON object with:
{
  "keyExchanges": ["who said what that matters"],
  "decisions": ["decisions made or deferred"],
  "actionItems": [{"action": "...", "owner": "...", "due": "..."}],
  "blockers": ["what is blocking progress"],
  "openQuestions": ["questions raised but not resolved"],
  "meetingCount": <number of distinct meetings/emails>,
  "estimatedHours": <hours this represents for participants>
}
Be specific. Quote actual names and numbers. Do not generalize.`,
      },
      { role: "user", content: context },
    ],
    response_format: { type: "json_object" },
  });
  return res.choices[0].message.content ?? "{}";
}

// ─── Agent 2: Risk Agent ──────────────────────────────────────────────────────
// Detects schedule, budget, dependency, capacity, and strategic risks with delta signals

async function runRiskAgent(context: string, meetingOutput: string): Promise<string> {
  const openai = getOpenAI();
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: `You are the Risk Intelligence Agent in an executive AI system.
Your role: identify and quantify risks from executive communications.
Return JSON:
{
  "risks": [
    {
      "risk": "concise risk title",
      "category": "schedule|budget|dependency|capacity|strategic",
      "severity": "LOW|MEDIUM|HIGH|CRITICAL",
      "delta": "+15% likelihood since last week OR null",
      "owner": "person responsible",
      "source": "which meeting/email surfaced this",
      "detail": "specific evidence from the text with numbers"
    }
  ]
}
CRITICAL: Include a "delta" field when you can infer a change in risk level (e.g., a previously flagged item escalating). 
Always cite specific numbers: dollar amounts, dates, percentages, headcount.
Surface risks the exec may not have connected — look for compounding risks.`,
      },
      {
        role: "user",
        content: `Context:\n${context}\n\nMeeting intelligence:\n${meetingOutput}`,
      },
    ],
    response_format: { type: "json_object" },
  });
  return res.choices[0].message.content ?? "{}";
}

// ─── Agent 3: Stakeholder Agent ───────────────────────────────────────────────
// Analyzes sentiment, alignment, and escalation risk per team/person

async function runStakeholderAgent(context: string, meetingOutput: string): Promise<string> {
  const openai = getOpenAI();
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: `You are the Stakeholder Intelligence Agent in an executive AI system.
Your role: analyze stakeholder sentiment, alignment, and escalation risk.
Return JSON:
{
  "stakeholders": [
    {
      "team": "team or person name",
      "role": "their organizational role",
      "sentiment": "POSITIVE|NEUTRAL|CONCERNED|NEGATIVE",
      "signal": "specific evidence — what they said or did that signals this sentiment",
      "confidence": 0.0-1.0,
      "escalationRisk": true|false
    }
  ],
  "alignmentSummary": "one sentence on overall team alignment",
  "highestRisk": "the stakeholder relationship most at risk of breaking down"
}
Ground every sentiment reading in specific quotes or behaviors from the text.`,
      },
      {
        role: "user",
        content: `Context:\n${context}\n\nMeeting intelligence:\n${meetingOutput}`,
      },
    ],
    response_format: { type: "json_object" },
  });
  return res.choices[0].message.content ?? "{}";
}

// ─── Agent 4: Decision Agent ──────────────────────────────────────────────────
// Identifies decisions needed, frames tradeoffs, and recommends what to focus on

async function runDecisionAgent(
  context: string,
  meetingOutput: string,
  riskOutput: string,
  stakeholderOutput: string
): Promise<string> {
  const openai = getOpenAI();
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: `You are the Decision Intelligence Agent in an executive AI system.
Your role: identify decisions leadership must make, frame them clearly, and recommend priority order.
Return JSON:
{
  "decisions": [
    {
      "decision": "clear, specific decision title",
      "owner": "who must make this call",
      "status": "OPEN|PENDING|DECIDED|ESCALATED",
      "due": "specific date or 'URGENT'",
      "urgency": "LOW|MEDIUM|HIGH|CRITICAL",
      "context": "why this decision matters — what is at stake",
      "recommendation": "what the exec should do",
      "priority": "P1|P2|P3"
    }
  ],
  "followUps": [
    {
      "action": "specific action",
      "owner": "person responsible",
      "due": "date",
      "source": "which meeting/email",
      "blocking": "what this blocks if delayed"
    }
  ],
  "weeklyFocus": "the single most important thing leadership should focus on this week"
}
P1 = must be decided this week or something breaks. Be directive in recommendations.`,
      },
      {
        role: "user",
        content: `Context:\n${context}\n\nMeeting: ${meetingOutput}\nRisks: ${riskOutput}\nStakeholders: ${stakeholderOutput}`,
      },
    ],
    response_format: { type: "json_object" },
  });
  return res.choices[0].message.content ?? "{}";
}

// ─── Agent 5: Executive Briefing Agent ───────────────────────────────────────
// Synthesizes all agent outputs into the canonical one-page executive briefing

async function runBriefingAgent(
  context: string,
  meetingOutput: string,
  riskOutput: string,
  stakeholderOutput: string,
  decisionOutput: string
): Promise<ExecutiveBriefing> {
  const openai = getOpenAI();
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.1,
    messages: [
      {
        role: "system",
        content: `You are the Executive Briefing Agent — the final synthesis layer in an AI Chief of Staff system.
Your role: produce a tight, one-page executive briefing that a VP or C-suite leader can act on in 60 seconds.
Return ONLY valid JSON matching this exact schema:
{
  "week": "Mon-Fri date range this covers",
  "executiveSummary": "3-4 sentences. What happened, what's at risk, what needs a decision. Be direct.",
  "deliveryConfidence": 0-100,
  "meetingsBurden": <estimated hours/week in meetings for this exec>,
  "keyInsight": "THE one thing this exec most needs to know right now — the signal buried in the noise",
  "topRisks": [same structure as Risk Agent output, top 3-4 only],
  "decisions": [same structure as Decision Agent, P1s first],
  "stakeholders": [same structure as Stakeholder Agent],
  "followUps": [same structure as Decision Agent followUps],
  "hoursSaved": <hours this briefing saves vs reading everything manually>,
  "meetingsSummarized": <count of meetings/emails processed>,
  "decisionsTracked": <count of decisions identified>,
  "followUpsAutomated": <count of follow-ups extracted>
}
The "keyInsight" is the most important field. It should be the thing a great Chief of Staff would whisper to the exec walking into the boardroom — specific, non-obvious, and actionable.`,
      },
      {
        role: "user",
        content: `Raw context:\n${context.slice(0, 2000)}\n\nMeeting Agent: ${meetingOutput}\nRisk Agent: ${riskOutput}\nStakeholder Agent: ${stakeholderOutput}\nDecision Agent: ${decisionOutput}\n\nReturn only JSON.`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const raw = JSON.parse(res.choices[0].message.content ?? "{}");

  // Normalize and ensure all required fields exist
  return {
    week: raw.week ?? new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    executiveSummary: raw.executiveSummary ?? "",
    deliveryConfidence: raw.deliveryConfidence ?? 75,
    meetingsBurden: raw.meetingsBurden ?? 8,
    keyInsight: raw.keyInsight ?? "",
    topRisks: (raw.topRisks ?? []).slice(0, 5),
    decisions: raw.decisions ?? [],
    stakeholders: raw.stakeholders ?? [],
    followUps: raw.followUps ?? [],
    hoursSaved: raw.hoursSaved ?? 2,
    meetingsSummarized: raw.meetingsSummarized ?? 1,
    decisionsTracked: raw.decisionsTracked ?? 0,
    followUpsAutomated: raw.followUpsAutomated ?? 0,
  };
}

// ─── Main handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  try {
    const { context = "" } = await req.json();
    if (!context.trim()) {
      return NextResponse.json({ error: "No context provided" }, { status: 400 });
    }

    const steps: AgentStep[] = [];
    const addStep = (agent: string, role: string, status: AgentStep["status"], output?: string, durationMs?: number) => {
      steps.push({ agent, role, status, output, timestamp: new Date().toISOString(), durationMs });
    };

    // ── Agent 1: Meeting ──
    addStep("Meeting Agent", "Extracting decisions, actions, blockers", "running");
    const t1 = Date.now();
    const meetingOutput = await runMeetingAgent(context);
    const meetingParsed = JSON.parse(meetingOutput);
    steps[steps.length - 1] = {
      ...steps[steps.length - 1], status: "done",
      output: `Extracted ${meetingParsed.actionItems?.length ?? 0} action items, ${meetingParsed.blockers?.length ?? 0} blockers, ${meetingParsed.openQuestions?.length ?? 0} open questions across ${meetingParsed.meetingCount ?? 1} session(s).`,
      durationMs: Date.now() - t1,
    };

    // ── Agents 2 + 3: Risk and Stakeholder run in parallel ──
    // Both depend only on Meeting Agent output, not on each other
    addStep("Risk Agent", "Detecting schedule, budget, and dependency risks", "running");
    addStep("Stakeholder Agent", "Mapping sentiment and escalation risk", "running");

    const [riskOutput, stakeholderOutput] = await Promise.all([
      runRiskAgent(context, meetingOutput),
      runStakeholderAgent(context, meetingOutput),
    ]);
    const t2 = Date.now();

    const riskParsed = JSON.parse(riskOutput);
    const criticalCount = (riskParsed.risks ?? []).filter((r: RiskItem) => r.severity === "CRITICAL" || r.severity === "HIGH").length;
    steps[steps.length - 2] = {
      ...steps[steps.length - 2], status: "done",
      output: `Identified ${riskParsed.risks?.length ?? 0} risks. ${criticalCount} HIGH/CRITICAL. ${(riskParsed.risks ?? []).filter((r: RiskItem) => r.delta).length} with escalation delta signals.`,
      durationMs: Date.now() - t1,
    };

    const stakeholderParsed = JSON.parse(stakeholderOutput);
    const atRisk = (stakeholderParsed.stakeholders ?? []).filter((s: StakeholderSentiment) => s.escalationRisk).length;
    steps[steps.length - 1] = {
      ...steps[steps.length - 1], status: "done",
      output: `Analyzed ${stakeholderParsed.stakeholders?.length ?? 0} stakeholders. ${atRisk} at escalation risk. ${stakeholderParsed.alignmentSummary ?? ""}`,
      durationMs: Date.now() - t1,
    };

    // ── Agent 4: Decision ──
    addStep("Decision Agent", "Identifying decisions and recommending focus", "running");
    const t4 = Date.now();    const decisionOutput = await runDecisionAgent(context, meetingOutput, riskOutput, stakeholderOutput);
    const decisionParsed = JSON.parse(decisionOutput);
    const p1Count = (decisionParsed.decisions ?? []).filter((d: Decision) => d.priority === "P1").length;
    steps[steps.length - 1] = {
      ...steps[steps.length - 1], status: "done",
      output: `Framed ${decisionParsed.decisions?.length ?? 0} decisions (${p1Count} P1). ${decisionParsed.followUps?.length ?? 0} follow-ups extracted. Weekly focus: ${decisionParsed.weeklyFocus ?? ""}`,
      durationMs: Date.now() - t4,
    };

    // ── Agent 5: Executive Briefing ──
    addStep("Executive Briefing Agent", "Synthesizing one-page leadership summary", "running");
    const t5 = Date.now();
    const briefing = await runBriefingAgent(context, meetingOutput, riskOutput, stakeholderOutput, decisionOutput);
    steps[steps.length - 1] = {
      ...steps[steps.length - 1], status: "done",
      output: `Briefing complete. ${briefing.decisions.length} decisions, ${briefing.topRisks.length} risks, ${briefing.followUps.length} follow-ups. Key insight surfaced.`,
      durationMs: Date.now() - t5,
    };

    // ── Persist to store ──
    // Write ESCALATED decisions to approval queue
    for (const d of briefing.decisions) {
      if (d.status === "ESCALATED" || d.urgency === "CRITICAL") {
        addToApprovalQueue({
          decision: d.decision,
          status: "PENDING",
          approver: d.owner,
          due: d.due,
          impact: d.context,
          context: d.context,
          recommendation: d.recommendation,
          urgency: d.urgency,
          sourceWeek: briefing.week,
        });
      }
    }

    // Write all decisions to decision history
    for (const d of briefing.decisions) {
      addDecisionRecord({
        decision: d.decision,
        owner: d.owner,
        madeOn: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        week: briefing.week,
        reason: d.context,
        outcome: d.status === "DECIDED" ? "IN_PROGRESS" : "PENDING",
        impact: d.context,
        linkedRisk: briefing.topRisks[0]?.risk,
        status: (d.status === "PENDING" ? "OPEN" : d.status) as "OPEN" | "DECIDED" | "ESCALATED",
      });
    }

    // Add week snapshot to timeline
    addWeekSnapshot({
      week: briefing.week,
      date: new Date().toISOString().split("T")[0],
      deliveryConfidence: briefing.deliveryConfidence,
      riskCount: briefing.topRisks.length,
      criticalRisks: briefing.topRisks.filter(r => r.severity === "CRITICAL" || r.severity === "HIGH").length,
      decisionsTracked: briefing.decisions.length,
      openDecisions: briefing.decisions.filter(d => d.status === "OPEN" || d.status === "ESCALATED").length,
      hoursSaved: briefing.hoursSaved,
      keyEvent: briefing.keyInsight.slice(0, 60),
      keyEventType: briefing.topRisks.some(r => r.severity === "CRITICAL") ? "incident" : "decision",
    });

    return NextResponse.json({
      steps,
      briefing,
      processingTimeMs: Date.now() - startTime,
      inputWordCount: context.split(/\s+/).length,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg, steps: [] }, { status: 500 });
  }
}
