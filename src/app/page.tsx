"use client";
import { useState, useRef } from "react";
import {
  Brain, AlertTriangle, Users, CheckSquare, FileText,
  Zap, TrendingUp, Clock, ChevronRight, Shield, Play,
  Upload, BarChart2, ArrowRight, Info, Target, Activity,
  Command
} from "lucide-react";
import { PRESETS, type AnalysisResult, type Preset } from "@/lib/types";
import CommandCenter from "@/app/components/CommandCenter";

// ─── Sentiment / severity helpers ─────────────────────────────────────────────

function SentimentBadge({ s }: { s: string }) {
  const map: Record<string, string> = {
    POSITIVE: "sentiment-positive", NEUTRAL: "sentiment-neutral",
    CONCERNED: "sentiment-concerned", NEGATIVE: "sentiment-negative",
  };
  return <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${map[s] ?? "sentiment-neutral"}`}>{s}</span>;
}

function SeverityBadge({ s }: { s: string }) {
  const map: Record<string, string> = {
    LOW: "risk-low", MEDIUM: "risk-medium", HIGH: "risk-high", CRITICAL: "risk-critical",
  };
  return <span className={`text-xs px-2 py-0.5 rounded font-semibold mono ${map[s] ?? "risk-medium"}`}>{s}</span>;
}

function StatusBadge({ s }: { s: string }) {
  const map: Record<string, string> = {
    OPEN: "status-open", PENDING: "status-pending", DECIDED: "status-decided", ESCALATED: "status-escalated",
  };
  return <span className={`text-xs px-2 py-0.5 rounded font-semibold ${map[s] ?? "status-pending"}`}>{s}</span>;
}

function UrgencyBadge({ u }: { u: string }) {
  const colors: Record<string, string> = {
    CRITICAL: "#ef4444", HIGH: "#f59e0b", MEDIUM: "#3b82f6", LOW: "#10b981",
  };
  return (
    <span className="text-xs px-2 py-0.5 rounded font-semibold mono"
      style={{ background: `${colors[u] ?? "#3b82f6"}18`, color: colors[u] ?? "#3b82f6", border: `1px solid ${colors[u] ?? "#3b82f6"}35` }}>
      {u}
    </span>
  );
}

// ─── Agent trace ──────────────────────────────────────────────────────────────

function AgentTrace({ steps }: { steps: AnalysisResult["steps"] }) {
  return (
    <div className="space-y-0">
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1;
        return (
          <div key={i} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 z-10 text-xs font-bold mono ${
                step.status === "done" ? "bg-emerald-500/20 border border-emerald-500/50 text-emerald-400" :
                step.status === "running" ? "bg-blue-500/20 border border-blue-500/50 text-blue-400" :
                "bg-red-500/20 border border-red-500/50 text-red-400"
              }`}>
                {step.status === "done" ? "✓" : step.status === "running" ? "⟳" : "✗"}
              </div>
              {!isLast && <div className="w-px flex-1 my-1" style={{ background: "var(--border)" }} />}
            </div>
            <div className="pb-4 flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{step.agent}</span>
                <span className="text-xs px-2 py-0.5 rounded" style={{ background: "var(--bg-surface)", color: "var(--text-secondary)" }}>{step.role}</span>
                {step.durationMs && <span className="text-xs mono ml-auto" style={{ color: "var(--text-muted)" }}>{step.durationMs}ms</span>}
              </div>
              {step.output && (
                <div className="text-xs rounded px-2 py-1.5 leading-relaxed" style={{ background: "rgba(59,130,246,0.05)", color: "var(--text-secondary)", border: "1px solid rgba(59,130,246,0.1)" }}>
                  {step.output}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="card p-5 space-y-3">
        <div className="h-4 rounded w-1/4" style={{ background: "var(--bg-surface)" }} />
        <div className="h-16 rounded" style={{ background: "var(--bg-surface)" }} />
        <div className="grid grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-16 rounded" style={{ background: "var(--bg-surface)" }} />)}
        </div>
      </div>
      {[...Array(3)].map((_, i) => (
        <div key={i} className="card p-4 space-y-2">
          <div className="h-4 rounded w-1/3" style={{ background: "var(--bg-surface)" }} />
          <div className="h-20 rounded" style={{ background: "var(--bg-surface)" }} />
        </div>
      ))}
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ onPreset }: { onPreset: (p: Preset) => void }) {
  const TAG_COLORS: Record<string, string> = {
    "Risk Agent showcase": "#ef4444",
    "Stakeholder Agent showcase": "#f59e0b",
    "Briefing Agent at full capacity": "#8b5cf6",
  };

  return (
    <div className="fade-in">
      <div className="text-center py-10 px-4 space-y-4">
        <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
          style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
          <Brain size={28} style={{ color: "var(--accent-blue)" }} />
        </div>
        <div>
          <h3 className="text-lg font-bold mb-1" style={{ color: "var(--text-primary)" }}>Your AI Chief of Staff</h3>
          <p className="text-sm max-w-md mx-auto leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Paste meeting transcripts, emails, or Slack threads. Five specialized agents extract risks, decisions,
            stakeholder sentiment, and action items — then synthesize it into a one-page executive briefing.
          </p>
        </div>
        <div className="flex items-center justify-center gap-6 text-xs" style={{ color: "var(--text-muted)" }}>
          {["Meeting Agent", "Risk Agent", "Stakeholder Agent", "Decision Agent", "Briefing Agent"].map((a, i) => (
            <div key={a} className="flex items-center gap-1.5">
              {i > 0 && <ArrowRight size={10} style={{ color: "var(--text-muted)" }} />}
              <span>{a}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Choose a scenario to see what each agent does
        </p>
        {PRESETS.map((p) => (
          <button key={p.id} onClick={() => onPreset(p)}
            className="w-full text-left p-4 rounded-xl transition-all group"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{p.label}</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{ background: `${TAG_COLORS[p.tag] ?? "#3b82f6"}18`, border: `1px solid ${TAG_COLORS[p.tag] ?? "#3b82f6"}35`, color: TAG_COLORS[p.tag] ?? "#3b82f6" }}>
                  {p.tag}
                </span>
              </div>
              <Play size={14} className="flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "var(--accent-blue)" }} />
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{p.narrative}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Confidence meter ─────────────────────────────────────────────────────────

function ConfidenceMeter({ value }: { value: number }) {
  const color = value >= 80 ? "var(--accent-green)" : value >= 60 ? "var(--accent-amber)" : "var(--accent-red)";
  const label = value >= 80 ? "On Track" : value >= 60 ? "At Risk" : "Off Track";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 rounded-full" style={{ background: "var(--bg-surface)" }}>
        <div className="h-2 rounded-full transition-all duration-700" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="text-xs mono font-bold w-16 text-right" style={{ color }}>{value}% {label}</span>
    </div>
  );
}

// ─── Full briefing dashboard ──────────────────────────────────────────────────

function BriefingDashboard({ result }: { result: AnalysisResult }) {
  const { briefing, steps } = result;
  const [activeTab, setActiveTab] = useState<"briefing" | "risks" | "decisions" | "stakeholders" | "followups" | "trace">("briefing");

  if (!briefing) return null;

  const tabs = [
    { id: "briefing", label: "Executive Briefing", icon: <FileText size={13} /> },
    { id: "risks", label: `Risks (${briefing.topRisks.length})`, icon: <AlertTriangle size={13} /> },
    { id: "decisions", label: `Decisions (${briefing.decisions.length})`, icon: <CheckSquare size={13} /> },
    { id: "stakeholders", label: `Stakeholders (${briefing.stakeholders.length})`, icon: <Users size={13} /> },
    { id: "followups", label: `Follow-ups (${briefing.followUps.length})`, icon: <ChevronRight size={13} /> },
    { id: "trace", label: "Agent Trace", icon: <Activity size={13} /> },
  ] as const;

  return (
    <div className="space-y-4 fade-in">
      {/* ROI bar */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Hours Saved", value: `${briefing.hoursSaved}h`, icon: <Clock size={14} />, color: "var(--accent-green)" },
          { label: "Meetings Processed", value: briefing.meetingsSummarized, icon: <Brain size={14} />, color: "var(--accent-blue)" },
          { label: "Decisions Tracked", value: briefing.decisionsTracked, icon: <CheckSquare size={14} />, color: "var(--accent-amber)" },
          { label: "Follow-ups", value: briefing.followUpsAutomated, icon: <ChevronRight size={14} />, color: "var(--accent-purple)" },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="card p-3 text-center">
            <div className="flex justify-center mb-1" style={{ color }}>{icon}</div>
            <div className="text-xl font-bold mono" style={{ color: "var(--text-primary)" }}>{value}</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 rounded-lg overflow-x-auto" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className="flex items-center gap-1.5 py-1.5 px-2.5 rounded text-xs font-medium transition-all whitespace-nowrap flex-shrink-0"
            style={{ background: activeTab === tab.id ? "var(--bg-surface)" : "transparent", color: activeTab === tab.id ? "var(--text-primary)" : "var(--text-muted)" }}>
            {tab.icon}{tab.label}
          </button>
        ))}
      </div>

      {/* ── Executive Briefing ── */}
      {activeTab === "briefing" && (
        <div className="space-y-4 fade-in">
          {/* Key Insight — hero card */}
          <div className="p-5 rounded-xl" style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.2)" }}>
            <div className="flex items-center gap-2 mb-2">
              <Target size={15} style={{ color: "var(--accent-blue)" }} />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-blue)" }}>Key Insight — What You Most Need to Know</span>
            </div>
            <p className="text-sm leading-relaxed font-medium" style={{ color: "var(--text-primary)" }}>{briefing.keyInsight}</p>
          </div>

          {/* Summary + confidence */}
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Week of {briefing.week}
              </span>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                {result.inputWordCount.toLocaleString()} words processed in {(result.processingTimeMs / 1000).toFixed(1)}s
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)", fontFamily: "Georgia, serif", lineHeight: 1.85 }}>
              {briefing.executiveSummary}
            </p>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span style={{ color: "var(--text-secondary)" }}>Delivery Confidence</span>
                <span style={{ color: "var(--text-muted)" }}>Synthesized from schedule risk, stakeholder alignment, and decision velocity</span>
              </div>
              <ConfidenceMeter value={briefing.deliveryConfidence} />
            </div>
          </div>

          {/* Quick risk + decision snapshot */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={14} style={{ color: "var(--accent-red)" }} />
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>Top Risks</span>
              </div>
              <div className="space-y-2">
                {briefing.topRisks.slice(0, 3).map((r, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <SeverityBadge s={r.severity} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>{r.risk}</div>
                      {r.delta && <div className="text-xs font-semibold mt-0.5" style={{ color: "var(--accent-amber)" }}>{r.delta}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckSquare size={14} style={{ color: "var(--accent-amber)" }} />
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>P1 Decisions Needed</span>
              </div>
              <div className="space-y-2">
                {briefing.decisions.filter(d => d.priority === "P1").slice(0, 3).map((d, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <UrgencyBadge u={d.urgency} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>{d.decision}</div>
                      <div className="text-xs" style={{ color: "var(--text-muted)" }}>{d.owner} · {d.due}</div>
                    </div>
                  </div>
                ))}
                {briefing.decisions.filter(d => d.priority === "P1").length === 0 && (
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>No P1 decisions this week.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Risks ── */}
      {activeTab === "risks" && (
        <div className="space-y-3 fade-in">
          {briefing.topRisks.map((r, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <SeverityBadge s={r.severity} />
                  <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{r.risk}</span>
                  {r.delta && (
                    <span className="text-xs px-2 py-0.5 rounded font-semibold mono"
                      style={{ background: "rgba(245,158,11,0.12)", color: "var(--accent-amber)", border: "1px solid rgba(245,158,11,0.3)" }}>
                      {r.delta}
                    </span>
                  )}
                </div>
                <span className="text-xs px-2 py-0.5 rounded flex-shrink-0 capitalize"
                  style={{ background: "var(--bg-surface)", color: "var(--text-secondary)" }}>{r.category}</span>
              </div>
              <p className="text-xs leading-relaxed mb-2" style={{ color: "var(--text-secondary)" }}>{r.detail}</p>
              <div className="flex gap-4 text-xs" style={{ color: "var(--text-muted)" }}>
                {r.owner && <span>Owner: <span style={{ color: "var(--text-secondary)" }}>{r.owner}</span></span>}
                <span>Source: <span style={{ color: "var(--text-secondary)" }}>{r.source}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Decisions ── */}
      {activeTab === "decisions" && (
        <div className="space-y-3 fade-in">
          {briefing.decisions.map((d, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs px-1.5 py-0.5 rounded mono font-bold"
                    style={{ background: d.priority === "P1" ? "rgba(239,68,68,0.15)" : d.priority === "P2" ? "rgba(245,158,11,0.15)" : "rgba(59,130,246,0.15)",
                      color: d.priority === "P1" ? "#ef4444" : d.priority === "P2" ? "#f59e0b" : "#3b82f6" }}>
                    {d.priority}
                  </span>
                  <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{d.decision}</span>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <StatusBadge s={d.status} />
                  <UrgencyBadge u={d.urgency} />
                </div>
              </div>
              <p className="text-xs mb-2 leading-relaxed" style={{ color: "var(--text-secondary)" }}>{d.context}</p>
              <div className="p-2 rounded text-xs" style={{ background: "rgba(16,185,129,0.06)", color: "var(--accent-green)", border: "1px solid rgba(16,185,129,0.15)" }}>
                <strong>Recommendation:</strong> {d.recommendation}
              </div>
              <div className="flex gap-4 text-xs mt-2" style={{ color: "var(--text-muted)" }}>
                <span>Owner: <span style={{ color: "var(--text-secondary)" }}>{d.owner}</span></span>
                <span>Due: <span style={{ color: "var(--text-secondary)" }}>{d.due}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Stakeholders ── */}
      {activeTab === "stakeholders" && (
        <div className="space-y-3 fade-in">
          {briefing.stakeholders.map((s, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{s.team}</span>
                    {s.escalationRisk && (
                      <span className="text-xs px-1.5 py-0.5 rounded font-semibold" style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.25)" }}>
                        ⚠ Escalation Risk
                      </span>
                    )}
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>{s.role}</div>
                </div>
                <div className="flex items-center gap-2">
                  <SentimentBadge s={s.sentiment} />
                  <span className="text-xs mono" style={{ color: "var(--text-muted)" }}>{Math.round(s.confidence * 100)}%</span>
                </div>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                <strong>Signal:</strong> {s.signal}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ── Follow-ups ── */}
      {activeTab === "followups" && (
        <div className="space-y-2 fade-in">
          {briefing.followUps.map((f, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded border-2 flex-shrink-0 mt-0.5" style={{ borderColor: "var(--border-bright)" }} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>{f.action}</div>
                  <div className="flex gap-4 text-xs flex-wrap" style={{ color: "var(--text-muted)" }}>
                    <span>Owner: <span style={{ color: "var(--text-secondary)" }}>{f.owner}</span></span>
                    <span>Due: <span style={{ color: "var(--text-secondary)" }}>{f.due}</span></span>
                    <span>From: <span style={{ color: "var(--text-secondary)" }}>{f.source}</span></span>
                    {f.blocking && <span style={{ color: "var(--accent-amber)" }}>Blocks: {f.blocking}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Agent Trace ── */}
      {activeTab === "trace" && (
        <div className="card p-5 fade-in">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={15} style={{ color: "var(--accent-blue)" }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
              Chain-of-Agents Execution
            </span>
            <span className="text-xs mono ml-auto" style={{ color: "var(--text-muted)" }}>
              Total: {(result.processingTimeMs / 1000).toFixed(1)}s
            </span>
          </div>
          <AgentTrace steps={steps} />
        </div>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function App() {
  const [context, setContext] = useState("");
  const [activePreset, setActivePreset] = useState<Preset | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [appMode, setAppMode] = useState<"briefing" | "command">("briefing");
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePreset = (p: Preset) => {
    setContext(p.context);
    setActivePreset(p);
    setHasStarted(true);
    setResult(null);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setContext(text);
    setActivePreset(null);
    setHasStarted(true);
  };

  const handleAnalyze = async () => {
    if (!context.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {/* Nav */}
      <nav style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-blue)" }}>
              <Brain size={14} className="text-white" />
            </div>
            <span className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>ExecutiveAI</span>
            <span className="text-xs px-1.5 py-0.5 rounded mono" style={{ background: "rgba(59,130,246,0.1)", color: "var(--accent-blue)", border: "1px solid rgba(59,130,246,0.2)" }}>
              v1.0
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setAppMode("briefing")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background: appMode === "briefing" ? "rgba(59,130,246,0.15)" : "transparent", color: appMode === "briefing" ? "var(--accent-blue)" : "var(--text-secondary)" }}>
              <Brain size={13} /> Brief Me
            </button>
            <button onClick={() => setAppMode("command")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background: appMode === "command" ? "rgba(139,92,246,0.15)" : "transparent", color: appMode === "command" ? "var(--accent-purple)" : "var(--text-secondary)" }}>
              <Command size={13} /> Command Center
            </button>
            <span className="text-xs hidden sm:block ml-2" style={{ color: "var(--text-muted)" }}>|</span>
            <a href="https://regulated-ai.vercel.app" target="_blank" rel="noopener noreferrer"
              className="text-xs px-3 py-1.5 rounded-lg transition-all hidden sm:block"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
              RegulatedAI →
            </a>
          </div>
        </div>
      </nav>

      {/* Page header */}
      <div style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-6xl mx-auto px-4 py-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>AI Chief of Staff</h1>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                5-agent pipeline: Meeting → Risk → Stakeholder → Decision → Executive Briefing
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { icon: <AlertTriangle size={12} />, label: "Risk Delta Signals", color: "#ef4444" },
                { icon: <Users size={12} />, label: "Sentiment Analysis", color: "#f59e0b" },
                { icon: <CheckSquare size={12} />, label: "Decision Framing", color: "#10b981" },
                { icon: <FileText size={12} />, label: "Executive Briefing", color: "#3b82f6" },
              ].map(({ icon, label, color }) => (
                <span key={label} className="flex items-center gap-1 text-xs px-2 py-1 rounded-full"
                  style={{ background: `${color}12`, border: `1px solid ${color}30`, color }}>
                  {icon}{label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {appMode === "command" ? (
          <div className="max-w-3xl mx-auto">
            <CommandCenter />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left panel — input */}
            <div className="lg:col-span-2 space-y-4">
            {/* Preset pills (compact after started) */}
            {hasStarted && (
              <div className="space-y-1">
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Scenarios:</p>
                {PRESETS.map(p => (
                  <button key={p.id} onClick={() => { handlePreset(p); setResult(null); }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs transition-all flex items-center gap-2"
                    style={{
                      background: activePreset?.id === p.id ? "rgba(59,130,246,0.1)" : "var(--bg-card)",
                      border: `1px solid ${activePreset?.id === p.id ? "rgba(59,130,246,0.3)" : "var(--border)"}`,
                      color: "var(--text-secondary)",
                    }}>
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: p.tagColor }} />
                    {p.label}
                  </button>
                ))}
                <button onClick={() => { setHasStarted(false); setResult(null); setContext(""); setActivePreset(null); }}
                  className="text-xs px-2 py-1 rounded" style={{ color: "var(--text-muted)" }}>
                  ← back
                </button>
              </div>
            )}

            {/* Narrative callout */}
            {activePreset && !result && !loading && (
              <div className="p-3 rounded-xl flex items-start gap-2 fade-in"
                style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.2)" }}>
                <Info size={13} className="flex-shrink-0 mt-0.5" style={{ color: "var(--accent-blue)" }} />
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{activePreset.narrative}</p>
              </div>
            )}

            {/* Text input */}
            {hasStarted && (
              <div className="card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                    Meeting / Email Context
                  </label>
                  <div className="flex gap-2">
                    <button onClick={() => fileRef.current?.click()}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all"
                      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
                      <Upload size={11} /> Upload
                    </button>
                    <input ref={fileRef} type="file" accept=".txt,.md,.pdf" className="hidden" onChange={handleFile} />
                  </div>
                </div>
                <textarea value={context} onChange={e => { setContext(e.target.value); setActivePreset(null); }}
                  rows={16} placeholder="Paste meeting transcripts, emails, or Slack threads..."
                  className="w-full rounded-lg px-3 py-2 text-xs resize-none outline-none leading-relaxed"
                  style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)", fontFamily: "inherit" }} />
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {context.split(/\s+/).filter(Boolean).length} words
                  </span>
                  <button onClick={handleAnalyze} disabled={loading || !context.trim()}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                    style={{
                      background: loading || !context.trim() ? "var(--bg-surface)" : "var(--accent-blue)",
                      color: loading || !context.trim() ? "var(--text-muted)" : "white",
                    }}>
                    {loading ? <><span className="animate-spin">⟳</span> Analyzing...</> : <><Zap size={13} /> Brief Me</>}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right panel — output */}
          <div className="lg:col-span-3">
            {!hasStarted && <EmptyState onPreset={handlePreset} />}
            {hasStarted && loading && <DashboardSkeleton />}
            {hasStarted && !loading && result && <BriefingDashboard result={result} />}
            {hasStarted && !loading && !result && (
              <div className="card p-8 text-center space-y-2">
                <Brain size={28} className="mx-auto" style={{ color: "var(--text-muted)" }} />
                <div className="text-sm" style={{ color: "var(--text-secondary)" }}>Ready to analyze</div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>Click "Brief Me" to run the 5-agent pipeline</div>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      <footer className="mt-12 py-5" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            ExecutiveAI — Built by{" "}
            <a href="https://www.linkedin.com/in/rahulreddypuchakayala/" target="_blank" rel="noopener noreferrer"
              style={{ color: "var(--accent-blue)" }}>Rahul Reddy</a>
            {" "}| AI/ML Engineer at Capital One |{" "}
            <a href="https://github.com/rahulreddyutd" target="_blank" rel="noopener noreferrer"
              style={{ color: "var(--accent-blue)" }}>GitHub</a>
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            Chain-of-Agents pattern (Ch. 7) + Cognitive Loop (Ch. 8) from "30 Agents Every AI Engineer Must Build"
          </p>
        </div>
      </footer>
    </div>
  );
}
