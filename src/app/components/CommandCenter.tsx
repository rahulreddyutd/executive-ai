"use client";
import { useState, useEffect, useCallback } from "react";
import {
  CheckSquare, Clock, ThumbsUp, ThumbsDown, Pause,
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  XCircle, RotateCcw, Calendar, Target, Activity, RefreshCw
} from "lucide-react";
import type { ApprovalItem, DecisionRecord, WeekSnapshot } from "@/lib/store";

function OutcomeBadge({ outcome }: { outcome?: string }) {
  const map: Record<string, { cls: string; label: string }> = {
    SUCCEEDED:   { cls: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30", label: "Succeeded" },
    FAILED:      { cls: "bg-red-500/15 text-red-400 border border-red-500/30", label: "Failed" },
    IN_PROGRESS: { cls: "bg-blue-500/15 text-blue-400 border border-blue-500/30", label: "In Progress" },
    PENDING:     { cls: "bg-amber-500/15 text-amber-400 border border-amber-500/30", label: "Pending" },
  };
  const { cls, label } = map[outcome ?? "PENDING"] ?? map.PENDING;
  return <span className={`text-xs px-2 py-0.5 rounded font-semibold ${cls}`}>{label}</span>;
}

function UrgencyDot({ urgency }: { urgency: string }) {
  const colors: Record<string, string> = { CRITICAL: "#ef4444", HIGH: "#f59e0b", MEDIUM: "#3b82f6", LOW: "#10b981" };
  return <span className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: colors[urgency] ?? "#3b82f6", display: "inline-block" }} />;
}

function ApprovalQueue({ items, onDecision }: {
  items: ApprovalItem[];
  onDecision: (id: string, decision: "APPROVED" | "REJECTED" | "DEFERRED", note: string) => void;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const pending = items.filter(i => i.status === "PENDING");
  const resolved = items.filter(i => i.status !== "PENDING");

  if (pending.length === 0 && resolved.length === 0) {
    return (
      <div className="card p-8 text-center space-y-2">
        <CheckCircle size={28} className="mx-auto" style={{ color: "var(--accent-green)" }} />
        <div className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Queue is clear</div>
        <div className="text-xs max-w-xs mx-auto" style={{ color: "var(--text-muted)" }}>
          Run an analysis with ESCALATED or CRITICAL decisions to populate the approval queue.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pending.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2" style={{ color: "var(--text-secondary)" }}>
            <span className="w-2 h-2 rounded-full animate-pulse inline-block" style={{ background: "var(--accent-amber)" }} />
            Pending Executive Approval ({pending.length})
          </div>
          {pending.map(item => (
            <div key={item.id} className="card p-5 space-y-4" style={{ border: "1px solid rgba(245,158,11,0.3)" }}>
              <div className="flex items-start gap-3">
                <UrgencyDot urgency={item.urgency} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{item.decision}</span>
                    <span className="text-xs px-2 py-0.5 rounded font-semibold"
                      style={{ background: "rgba(245,158,11,0.12)", color: "var(--accent-amber)", border: "1px solid rgba(245,158,11,0.25)" }}>
                      PENDING APPROVAL
                    </span>
                  </div>
                  <div className="flex gap-4 text-xs flex-wrap" style={{ color: "var(--text-muted)" }}>
                    <span>Approver: <span style={{ color: "var(--text-secondary)" }}>{item.approver}</span></span>
                    <span>Due: <span style={{ color: "var(--accent-amber)" }}>{item.due}</span></span>
                    <span>Week: {item.sourceWeek}</span>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
                <div className="text-xs font-semibold mb-1" style={{ color: "var(--accent-red)" }}>IMPACT</div>
                <div className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{item.impact}</div>
              </div>
              <div className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                <strong style={{ color: "var(--text-primary)" }}>Context:</strong> {item.context}
              </div>
              <div className="p-2 rounded text-xs" style={{ background: "rgba(16,185,129,0.06)", color: "var(--accent-green)", border: "1px solid rgba(16,185,129,0.15)" }}>
                <strong>Recommendation:</strong> {item.recommendation}
              </div>
              <div>
                <label className="text-xs mb-1 block" style={{ color: "var(--text-secondary)" }}>Executive Note (logged to decision history)</label>
                <input value={notes[item.id] ?? ""} onChange={e => setNotes(n => ({ ...n, [item.id]: e.target.value }))}
                  placeholder="Add rationale for audit trail..."
                  className="w-full rounded px-3 py-1.5 text-xs outline-none"
                  style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => onDecision(item.id, "APPROVED", notes[item.id] ?? "")}
                  className="flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
                  style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", color: "#10b981" }}>
                  <ThumbsUp size={12} /> Approve
                </button>
                <button onClick={() => onDecision(item.id, "DEFERRED", notes[item.id] ?? "")}
                  className="flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
                  style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }}>
                  <Pause size={12} /> Defer
                </button>
                <button onClick={() => onDecision(item.id, "REJECTED", notes[item.id] ?? "")}
                  className="flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
                  style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }}>
                  <ThumbsDown size={12} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {resolved.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Recently Resolved</div>
          {resolved.slice(0, 5).map(item => (
            <div key={item.id} className="card p-3 flex items-start gap-3">
              {item.status === "APPROVED" ? <CheckCircle size={14} style={{ color: "var(--accent-green)" }} className="flex-shrink-0 mt-0.5" />
               : item.status === "REJECTED" ? <XCircle size={14} style={{ color: "var(--accent-red)" }} className="flex-shrink-0 mt-0.5" />
               : <Pause size={14} style={{ color: "var(--accent-amber)" }} className="flex-shrink-0 mt-0.5" />}
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>{item.decision}</div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {item.status} by {item.resolvedBy}{item.resolutionNote ? ` — "${item.resolutionNote}"` : ""}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DecisionMemory({ decisions, onUpdateOutcome }: {
  decisions: DecisionRecord[];
  onUpdateOutcome: (id: string, outcome: string, note: string) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [editNote, setEditNote] = useState("");
  const [editOutcome, setEditOutcome] = useState("SUCCEEDED");
  const statusColors: Record<string, string> = { DECIDED: "#10b981", OPEN: "#f59e0b", ESCALATED: "#ef4444" };

  return (
    <div className="space-y-3">
      {decisions.map(d => (
        <div key={d.id} className="card p-4 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-xs mono font-bold px-1.5 py-0.5 rounded" style={{ background: "var(--bg-surface)", color: "var(--text-muted)" }}>{d.id}</span>
                <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{d.decision}</span>
              </div>
              <div className="flex gap-2 text-xs flex-wrap" style={{ color: "var(--text-muted)" }}>
                <span style={{ color: "var(--text-secondary)" }}>{d.owner}</span>
                <span>·</span><span>{d.madeOn}</span><span>·</span><span>{d.week}</span>
                {d.linkedRisk && <span style={{ color: "var(--accent-amber)" }}>↳ {d.linkedRisk}</span>}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <span className="text-xs px-2 py-0.5 rounded font-semibold"
                style={{ background: `${statusColors[d.status] ?? "#3b82f6"}18`, color: statusColors[d.status] ?? "#3b82f6", border: `1px solid ${statusColors[d.status] ?? "#3b82f6"}35` }}>
                {d.status}
              </span>
              <OutcomeBadge outcome={d.outcome} />
            </div>
          </div>
          <div className="text-xs leading-relaxed p-2 rounded" style={{ background: "var(--bg-surface)", color: "var(--text-secondary)" }}>
            <strong>Reason:</strong> {d.reason}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Target size={11} style={{ color: "var(--accent-blue)" }} />
            <span style={{ color: "var(--text-secondary)" }}><strong>Impact:</strong> {d.impact}</span>
          </div>
          {d.outcomeNote && (
            <div className="text-xs p-2 rounded" style={{ background: "rgba(59,130,246,0.05)", color: "var(--text-secondary)", border: "1px solid rgba(59,130,246,0.1)" }}>
              <strong>Outcome:</strong> {d.outcomeNote}
            </div>
          )}
          {editing === d.id ? (
            <div className="space-y-2 p-3 rounded-lg" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              <div className="flex gap-1">
                {(["SUCCEEDED","IN_PROGRESS","FAILED","PENDING"] as const).map(o => (
                  <button key={o} onClick={() => setEditOutcome(o)}
                    className="flex-1 py-1 rounded text-xs font-medium transition-all"
                    style={{ background: editOutcome === o ? "var(--accent-blue)" : "var(--bg-card)", color: editOutcome === o ? "white" : "var(--text-muted)" }}>
                    {o.replace("_"," ")}
                  </button>
                ))}
              </div>
              <input value={editNote} onChange={e => setEditNote(e.target.value)}
                placeholder="What happened? What was the result?"
                className="w-full rounded px-3 py-1.5 text-xs outline-none"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
              <div className="flex gap-2">
                <button onClick={() => { onUpdateOutcome(d.id, editOutcome, editNote); setEditing(null); }}
                  className="flex-1 py-1.5 rounded text-xs font-semibold" style={{ background: "var(--accent-blue)", color: "white" }}>
                  Save Outcome
                </button>
                <button onClick={() => setEditing(null)} className="px-3 py-1.5 rounded text-xs" style={{ color: "var(--text-muted)" }}>Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => { setEditing(d.id); setEditOutcome(d.outcome ?? "PENDING"); setEditNote(d.outcomeNote ?? ""); }}
              className="text-xs px-2 py-1 rounded" style={{ color: "var(--text-muted)", background: "var(--bg-surface)" }}>
              <RotateCcw size={10} className="inline mr-1" />Update outcome
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function ExecutiveTimeline({ snapshots }: { snapshots: WeekSnapshot[] }) {
  if (snapshots.length === 0) return (
    <div className="card p-8 text-center" style={{ color: "var(--text-muted)" }}>
      <Activity size={24} className="mx-auto mb-2" />
      <div className="text-sm">Run analyses to build the timeline</div>
    </div>
  );

  const maxConf = 100;
  const minConf = Math.max(0, Math.min(...snapshots.map(s => s.deliveryConfidence)) - 10);
  const range = Math.max(maxConf - minConf, 1);
  const chartH = 120;
  const vbWidth = snapshots.length * 60;
  const points = snapshots.map((s, i) => ({
    x: snapshots.length === 1 ? vbWidth / 2 : (i / (snapshots.length - 1)) * vbWidth,
    y: ((maxConf - s.deliveryConfidence) / range) * chartH,
    snap: s,
  }));
  const polyline = points.map(p => `${p.x},${p.y}`).join(" ");
  const eventColors: Record<string, string> = { decision: "#3b82f6", risk: "#ef4444", milestone: "#10b981", incident: "#f59e0b" };

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--text-secondary)" }}>
          Delivery Confidence — Week over Week
        </div>
        <div className="relative w-full" style={{ paddingBottom: `${chartH + 44}px` }}>
          <svg
            width="100%"
            height={chartH}
            viewBox={`0 0 ${snapshots.length * 60} ${chartH}`}
            preserveAspectRatio="xMidYMid meet"
            style={{ position: "absolute", top: 0, left: 0, overflow: "visible" }}
          >
            <defs>
              <linearGradient id="tGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[100,80,60].map(v => (
              <line key={v} x1="0" y1={((maxConf-v)/range)*chartH} x2={vbWidth} y2={((maxConf-v)/range)*chartH}
                stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
            ))}
            <polygon points={`${points[0]?.x ?? 0},${chartH} ${polyline} ${points[points.length-1]?.x ?? vbWidth},${chartH}`} fill="url(#tGrad)" />
            <polyline points={polyline} fill="none" stroke="#3b82f6" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
            {points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="#0f1729" stroke="#3b82f6" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <div className="absolute bottom-0 left-0 right-0 flex" style={{ paddingTop: `${chartH + 6}px` }}>
            {snapshots.map((s, i) => (
              <div key={i} className="text-center flex-1">
                <div className="text-xs" style={{ color: "var(--text-muted)", fontSize: "10px" }}>{s.week.split("-")[0].trim()}</div>
                <div className="font-bold mono text-xs" style={{ color: s.deliveryConfidence >= 80 ? "var(--accent-green)" : s.deliveryConfidence >= 65 ? "var(--accent-amber)" : "var(--accent-red)" }}>
                  {s.deliveryConfidence}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {[...snapshots].reverse().map((s, i) => {
          const prev = i < snapshots.length - 1 ? [...snapshots].reverse()[i + 1] : null;
          const delta = prev ? s.deliveryConfidence - prev.deliveryConfidence : 0;
          return (
            <div key={i} className="card p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Calendar size={11} style={{ color: "var(--text-muted)" }} />
                    <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{s.week}</span>
                    {s.keyEvent && (
                      <span className="text-xs px-2 py-0.5 rounded font-medium"
                        style={{ background: `${eventColors[s.keyEventType ?? "decision"]}18`, color: eventColors[s.keyEventType ?? "decision"], border: `1px solid ${eventColors[s.keyEventType ?? "decision"]}30` }}>
                        {s.keyEventType === "incident" ? "⚠ " : s.keyEventType === "milestone" ? "✓ " : "→ "}{s.keyEvent.slice(0, 50)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {delta !== 0 && (
                    <span className="text-xs font-semibold mono flex items-center gap-0.5"
                      style={{ color: delta > 0 ? "var(--accent-green)" : "var(--accent-red)" }}>
                      {delta > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      {delta > 0 ? "+" : ""}{delta}pp
                    </span>
                  )}
                  <span className="text-xl font-bold mono"
                    style={{ color: s.deliveryConfidence >= 80 ? "var(--accent-green)" : s.deliveryConfidence >= 65 ? "var(--accent-amber)" : "var(--accent-red)" }}>
                    {s.deliveryConfidence}%
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Risks", value: s.riskCount },
                  { label: "Critical", value: s.criticalRisks, alert: s.criticalRisks > 0 },
                  { label: "Decisions", value: s.decisionsTracked },
                  { label: "Open", value: s.openDecisions, alert: s.openDecisions > 2 },
                ].map(({ label, value, alert }) => (
                  <div key={label} className="text-center p-1.5 rounded" style={{ background: "var(--bg-surface)" }}>
                    <div className="font-bold mono text-sm" style={{ color: alert ? "var(--accent-amber)" : "var(--text-primary)" }}>{value}</div>
                    <div style={{ color: "var(--text-muted)", fontSize: "10px" }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function CommandCenter() {
  const [activeTab, setActiveTab] = useState<"queue"|"history"|"timeline">("queue");
  const [queue, setQueue] = useState<ApprovalItem[]>([]);
  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [timeline, setTimeline] = useState<WeekSnapshot[]>([]);
  const [stats, setStats] = useState({ pendingApprovals: 0, totalDecisions: 0, weeksTracked: 0, openDecisions: 0 });
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      setQueue(data.queue ?? []); setDecisions(data.decisions ?? []);
      setTimeline(data.timeline ?? []); setStats(data.stats ?? {});
      setLastRefresh(new Date());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { const t = setInterval(() => fetchData(true), 10000); return () => clearInterval(t); }, [fetchData]);

  const handleDecision = async (id: string, decision: "APPROVED"|"REJECTED"|"DEFERRED", note: string) => {
    await fetch("/api/approval", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, decision, resolvedBy: "Executive", note }) });
    fetchData(true);
  };

  const handleUpdateOutcome = async (id: string, outcome: string, note: string) => {
    await fetch("/api/decisions", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, outcome, note }) });
    fetchData(true);
  };

  const tabs = [
    { id: "queue" as const, label: `Approval Queue${stats.pendingApprovals > 0 ? ` (${stats.pendingApprovals})` : ""}`, icon: <CheckSquare size={13}/> },
    { id: "history" as const, label: `Decision History (${stats.totalDecisions})`, icon: <Clock size={13}/> },
    { id: "timeline" as const, label: `Timeline (${stats.weeksTracked}w)`, icon: <Activity size={13}/> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Executive Command Center</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {lastRefresh ? `Updated ${Math.round((Date.now() - lastRefresh.getTime()) / 1000)}s ago · auto-refreshes every 10s` : "Loading..."}
          </p>
        </div>
        <button onClick={() => fetchData()} className="p-2 rounded-lg" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Pending Approval", value: stats.pendingApprovals, color: stats.pendingApprovals > 0 ? "var(--accent-amber)" : "var(--accent-green)", icon: <AlertTriangle size={13}/> },
          { label: "Open Decisions", value: stats.openDecisions, color: "var(--accent-blue)", icon: <CheckSquare size={13}/> },
          { label: "Total Decisions", value: stats.totalDecisions, color: "var(--text-secondary)", icon: <Clock size={13}/> },
          { label: "Weeks Tracked", value: stats.weeksTracked, color: "var(--accent-purple)", icon: <Calendar size={13}/> },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className="card p-3 text-center">
            <div className="flex justify-center mb-1" style={{ color }}>{icon}</div>
            <div className="text-xl font-bold mono" style={{ color: "var(--text-primary)" }}>{value}</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 p-1 rounded-lg" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-medium transition-all"
            style={{ background: activeTab === tab.id ? "var(--bg-surface)" : "transparent", color: activeTab === tab.id ? "var(--text-primary)" : "var(--text-muted)" }}>
            {tab.icon}{tab.label}
          </button>
        ))}
      </div>

      {activeTab === "queue" && <ApprovalQueue items={queue} onDecision={handleDecision} />}
      {activeTab === "history" && <DecisionMemory decisions={decisions} onUpdateOutcome={handleUpdateOutcome} />}
      {activeTab === "timeline" && <ExecutiveTimeline snapshots={timeline} />}
    </div>
  );
}
