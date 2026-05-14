import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";

// ── Helpers ────────────────────────────────────────────────────────────────────
const getScoreColor = (score) => {
  if (score >= 70) return "#10b981";
  if (score >= 40) return "#f59e0b";
  return "#ef4444";
};

const getScoreLabel = (score) => {
  if (score >= 70) return "Strong Match";
  if (score >= 40) return "Moderate Match";
  return "Weak Match";
};

const gradeColor = (grade) => {
  switch (grade) {
    case "A": return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    case "B": return "bg-blue-500/20 text-blue-300 border-blue-500/40";
    case "C": return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    case "D": return "bg-orange-500/20 text-orange-300 border-orange-500/40";
    default:  return "bg-red-500/20 text-red-300 border-red-500/40";
  }
};

const BREAKDOWN_LABELS = {
  keyword_density:  "Keyword Density",
  contact_info:     "Contact Info",
  sections_present: "Sections",
  formatting:       "Formatting",
  length:           "Length",
  action_verbs:     "Action Verbs",
};

// ── Mini circular ring ─────────────────────────────────────────────────────────
function MiniRing({ score, color }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.strokeDashoffset = circ;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (ref.current) ref.current.style.strokeDashoffset = offset;
        })
      );
    }
  }, [score, circ, offset]);

  return (
    <svg viewBox="0 0 70 70" className="w-16 h-16 -rotate-90">
      <circle cx="35" cy="35" r={r} fill="none" stroke="#1e293b" strokeWidth={7} />
      <circle
        ref={ref}
        cx="35" cy="35" r={r}
        fill="none" stroke={color} strokeWidth={7}
        strokeDasharray={circ}
        strokeDashoffset={circ}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1s ease" }}
      />
    </svg>
  );
}

// ── Main ScoreCard ─────────────────────────────────────────────────────────────
export default function ScoreCard({ score, matched, total, atsScore, atsGrade, atsFeedback = [], atsBreakdown = {} }) {
  const [showFeedback, setShowFeedback] = useState(false);
  const radius = 72;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);
  const circleRef = useRef(null);

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.style.strokeDashoffset = circumference;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (circleRef.current) circleRef.current.style.strokeDashoffset = offset;
        });
      });
    }
  }, [score, offset, circumference]);

  const atsColor = atsScore != null ? getScoreColor(atsScore) : "#6366f1";

  return (
    <div className="glass p-6 flex flex-col gap-4 animate-fade-in">
      {/* ── Skill Score + ATS Ring Row ─────────────────────────────────── */}
      <div className="flex items-start gap-4">
        {/* Main skill-gap ring */}
        <div className="flex flex-col items-center gap-2 flex-1">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Skill Score</h2>
          <div className="relative w-36 h-36">
            <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              <circle cx="90" cy="90" r={radius} fill="none" stroke="#1e293b" strokeWidth={stroke} />
              <circle
                ref={circleRef}
                cx="90" cy="90" r={radius}
                fill="none"
                stroke={score >= 40 ? "url(#scoreGrad)" : color}
                strokeWidth={stroke}
                strokeDasharray={circumference}
                strokeDashoffset={circumference}
                strokeLinecap="round"
                className="score-ring"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-white">{score}%</span>
              <span className="text-xs font-medium mt-0.5" style={{ color }}>{getScoreLabel(score)}</span>
            </div>
          </div>
          <div className="flex gap-4 text-center">
            <div>
              <p className="text-xl font-bold text-emerald-400">{matched}</p>
              <p className="text-xs text-slate-500">Matched</p>
            </div>
            <div className="w-px bg-slate-700" />
            <div>
              <p className="text-xl font-bold text-slate-300">{total}</p>
              <p className="text-xs text-slate-500">Required</p>
            </div>
          </div>
        </div>

        {/* ATS ring */}
        {atsScore != null && (
          <div className="flex flex-col items-center gap-2 flex-1">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">ATS Score</h2>
            <div className="relative">
              <MiniRing score={atsScore} color={atsColor} />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-black text-white">{atsScore}</span>
              </div>
            </div>
            <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${gradeColor(atsGrade)}`}>
              Grade {atsGrade}
            </span>
            <div className="w-full space-y-1 mt-1">
              {Object.entries(atsBreakdown).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="text-slate-500 text-[10px] w-20 shrink-0 truncate">{BREAKDOWN_LABELS[key] || key}</span>
                  <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${val}%`, backgroundColor: getScoreColor(val) }}
                    />
                  </div>
                  <span className="text-slate-400 text-[10px] w-6 text-right">{Math.round(val)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── ATS Feedback collapsible ───────────────────────────────────── */}
      {atsFeedback.length > 0 && (
        <div className="border-t border-slate-700/50 pt-3">
          <button
            id="ats-feedback-toggle"
            onClick={() => setShowFeedback((v) => !v)}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-indigo-300 transition-colors w-full"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            ATS Feedback ({atsFeedback.length} tips)
            {showFeedback ? <ChevronUp className="w-3 h-3 ml-auto" /> : <ChevronDown className="w-3 h-3 ml-auto" />}
          </button>
          {showFeedback && (
            <ul className="mt-2 space-y-1.5">
              {atsFeedback.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-400">
                  <span className="text-amber-400 mt-0.5 shrink-0">→</span>
                  {tip}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
