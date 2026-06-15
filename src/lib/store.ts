// ─── Global singleton store — survives across API route calls in the same instance ──
// Uses globalThis so Next.js module caching doesn't create separate instances per route

export interface ApprovalItem {
  id: string;
  decision: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "DEFERRED";
  approver: string;
  due: string;
  impact: string;
  context: string;
  recommendation: string;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  submittedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNote?: string;
  sourceWeek: string;
}

export interface DecisionRecord {
  id: string;
  decision: string;
  owner: string;
  madeOn: string;
  week: string;
  reason: string;
  outcome?: "SUCCEEDED" | "FAILED" | "IN_PROGRESS" | "PENDING";
  outcomeNote?: string;
  impact: string;
  linkedRisk?: string;
  status: "OPEN" | "DECIDED" | "ESCALATED";
}

export interface WeekSnapshot {
  week: string;
  date: string;
  deliveryConfidence: number;
  riskCount: number;
  criticalRisks: number;
  decisionsTracked: number;
  openDecisions: number;
  hoursSaved: number;
  keyEvent?: string;
  keyEventType?: "decision" | "risk" | "milestone" | "incident";
}

interface Store {
  approvalQueue: ApprovalItem[];
  decisionHistory: DecisionRecord[];
  timeline: WeekSnapshot[];
  seeded: boolean;
}

// Attach to globalThis so all API routes share the same instance
declare global {
  // eslint-disable-next-line no-var
  var __executiveAiStore: Store | undefined;
}

function getStore(): Store {
  if (!globalThis.__executiveAiStore) {
    globalThis.__executiveAiStore = {
      approvalQueue: [],
      decisionHistory: [],
      timeline: [],
      seeded: false,
    };
    seedStore(globalThis.__executiveAiStore);
  }
  return globalThis.__executiveAiStore;
}

function seedStore(store: Store) {
  if (store.seeded) return;
  store.seeded = true;

  store.timeline = [
    { week: "May 12-16", date: "2025-05-12", deliveryConfidence: 88, riskCount: 2, criticalRisks: 0, decisionsTracked: 3, openDecisions: 1, hoursSaved: 3.5, keyEvent: "Q3 roadmap approved", keyEventType: "milestone" },
    { week: "May 19-23", date: "2025-05-19", deliveryConfidence: 84, riskCount: 3, criticalRisks: 0, decisionsTracked: 4, openDecisions: 2, hoursSaved: 4.0, keyEvent: "Engineering capacity flagged", keyEventType: "risk" },
    { week: "May 26-30", date: "2025-05-26", deliveryConfidence: 79, riskCount: 4, criticalRisks: 1, decisionsTracked: 5, openDecisions: 3, hoursSaved: 4.2, keyEvent: "Stripe dependency identified", keyEventType: "risk" },
    { week: "Jun 2-6",   date: "2025-06-02", deliveryConfidence: 71, riskCount: 5, criticalRisks: 2, decisionsTracked: 6, openDecisions: 4, hoursSaved: 5.1, keyEvent: "Launch date at risk — escalated to CTO", keyEventType: "incident" },
    { week: "Jun 9-13",  date: "2025-06-09", deliveryConfidence: 65, riskCount: 6, criticalRisks: 2, decisionsTracked: 7, openDecisions: 3, hoursSaved: 5.8, keyEvent: "Launch delay decision pending", keyEventType: "decision" },
  ];

  store.decisionHistory = [
    { id: "DEC-001", decision: "Approve Q3 roadmap with SSO deprioritized", owner: "VP Product", madeOn: "May 14", week: "May 12-16", reason: "Engineering capacity insufficient for SSO and reporting simultaneously. Reporting chosen to protect $1.4M ARR.", outcome: "IN_PROGRESS", outcomeNote: "Reporting on track for Sep 30 delivery.", impact: "Protected $1.4M ARR at churn risk", linkedRisk: "Customer churn — 14 accounts", status: "DECIDED" },
    { id: "DEC-002", decision: "Defer AWS infra migration to Q4", owner: "CTO", madeOn: "May 21", week: "May 19-23", reason: "Migration risk too high pre-launch. Horizontal scaling approved as interim solution.", outcome: "IN_PROGRESS", outcomeNote: "Scaling approved. $45K credits allocated.", impact: "Averted Black Friday load risk", linkedRisk: "AWS infrastructure capacity", status: "DECIDED" },
    { id: "DEC-003", decision: "Escalate Stripe dependency to engineering priority 1", owner: "Engineering Lead", madeOn: "May 28", week: "May 26-30", reason: "Stripe API changes broke staging. 3 days lost. Risk of July 15 miss increasing.", outcome: "FAILED", outcomeNote: "Stripe cannot fix until Jun 19. One-week slip now near-certain.", impact: "$80K media placement at risk", linkedRisk: "Stripe API dependency", status: "DECIDED" },
    { id: "DEC-004", decision: "Move launch from July 15 to July 22", owner: "CTO", madeOn: "Jun 3", week: "Jun 2-6", reason: "Stripe confirmed Jun 19 fix. Full scope launch at July 22 preferred over reduced scope July 15.", outcome: "PENDING", outcomeNote: "Pending executive sign-off. Marketing notified.", impact: "$80K non-refundable media spend accepted", linkedRisk: "Launch date — Stripe dependency", status: "ESCALATED" },
    { id: "DEC-005", decision: "Approve horizontal scaling for Black Friday load", owner: "CTO", madeOn: "Jun 10", week: "Jun 9-13", reason: "Architecture recommendation: horizontal scaling is lower risk than infra migration 6 weeks pre-launch.", outcome: "PENDING", outcomeNote: "Finance approval for $45K credits pending.", impact: "$45K additional AWS credits this quarter", linkedRisk: "AWS capacity — Black Friday", status: "OPEN" },
  ];

  store.approvalQueue = [
    { id: "APQ-001", decision: "Delay launch to July 22", status: "PENDING", approver: "CTO", due: "Wednesday EOD", impact: "$80K non-refundable media spend accepted. Marketing notified.", context: "Stripe API dependency confirmed unfixable until Jun 19. Engineering lead recommends July 22 full-scope launch over July 15 reduced-scope launch. Marketing has $80K in non-refundable placements.", recommendation: "Approve July 22. Reduced scope on July 15 carries higher customer trust risk than the $80K sunk cost.", urgency: "CRITICAL", submittedAt: new Date(Date.now() - 3600000 * 6).toISOString(), sourceWeek: "Jun 9-13" },
    { id: "APQ-002", decision: "Approve $45K AWS horizontal scaling credits", status: "PENDING", approver: "CFO", due: "Thursday EOD", impact: "Prevents Black Friday load failure. Alternative is infra migration — higher risk at 6 weeks pre-launch.", context: "Engineering recommends horizontal scaling over infrastructure migration. $45K in additional AWS credits required this quarter. Marcus submitted architecture recommendation as requested.", recommendation: "Approve. $45K is cheap insurance against a Black Friday P0 that would cost far more in SLA credits and churn.", urgency: "HIGH", submittedAt: new Date(Date.now() - 3600000 * 2).toISOString(), sourceWeek: "Jun 9-13" },
  ];
}

// ─── Public API ────────────────────────────────────────────────────────────────

export function getApprovalQueue(): ApprovalItem[] {
  return [...getStore().approvalQueue].sort((a, b) => {
    const order = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    return (order[a.urgency] ?? 2) - (order[b.urgency] ?? 2);
  });
}

export function addToApprovalQueue(item: Omit<ApprovalItem, "id" | "submittedAt">): ApprovalItem {
  const store = getStore();
  const newItem: ApprovalItem = { ...item, id: `APQ-${Date.now().toString(36).toUpperCase()}`, submittedAt: new Date().toISOString() };
  store.approvalQueue.push(newItem);
  return newItem;
}

export function resolveApproval(id: string, decision: "APPROVED" | "REJECTED" | "DEFERRED", resolvedBy: string, note: string): boolean {
  const store = getStore();
  const item = store.approvalQueue.find(i => i.id === id);
  if (!item) return false;
  item.status = decision;
  item.resolvedAt = new Date().toISOString();
  item.resolvedBy = resolvedBy;
  item.resolutionNote = note;
  const existing = store.decisionHistory.find(d => d.decision === item.decision);
  if (existing) {
    existing.status = decision === "APPROVED" ? "DECIDED" : "OPEN";
    existing.outcome = decision === "APPROVED" ? "IN_PROGRESS" : "PENDING";
    existing.outcomeNote = note;
  }
  return true;
}

export function getDecisionHistory(): DecisionRecord[] {
  return [...getStore().decisionHistory].sort((a, b) => b.id.localeCompare(a.id));
}

export function addDecisionRecord(record: Omit<DecisionRecord, "id">): DecisionRecord {
  const store = getStore();
  const newRecord: DecisionRecord = { ...record, id: `DEC-${String(store.decisionHistory.length + 1).padStart(3, "0")}` };
  store.decisionHistory.push(newRecord);
  return newRecord;
}

export function updateDecisionOutcome(id: string, outcome: DecisionRecord["outcome"], note: string): boolean {
  const store = getStore();
  const record = store.decisionHistory.find(d => d.id === id);
  if (!record) return false;
  record.outcome = outcome;
  record.outcomeNote = note;
  return true;
}

export function getTimeline(): WeekSnapshot[] {
  return [...getStore().timeline].sort((a, b) => a.date.localeCompare(b.date));
}

export function addWeekSnapshot(snapshot: WeekSnapshot): void {
  const store = getStore();
  const existing = store.timeline.findIndex(s => s.week === snapshot.week);
  if (existing >= 0) store.timeline[existing] = snapshot;
  else store.timeline.push(snapshot);
}

export function getStoreStats() {
  const store = getStore();
  return {
    pendingApprovals: store.approvalQueue.filter(i => i.status === "PENDING").length,
    totalDecisions: store.decisionHistory.length,
    weeksTracked: store.timeline.length,
    openDecisions: store.decisionHistory.filter(d => d.status === "OPEN" || d.status === "ESCALATED").length,
  };
}
