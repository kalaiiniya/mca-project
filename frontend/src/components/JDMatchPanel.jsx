import { useRef, useEffect } from "react";
import { CheckCircle2, XCircle, Star } from "lucide-react";

// ── Grade colour helper ────────────────────────────────────────────────────────
const gradeColor = (grade) => {
  switch (grade) {
    case "A": return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    case "B": return "bg-blue-500/20 text-blue-300 border-blue-500/40";
    case "C": return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    case "D": return "bg-orange-500/20 text-orange-300 border-orange-500/40";
    default:  return "bg-red-500/20 text-red-300 border-red-500/40";
  }
};

const ringColor = (score) => {
  if (score >= 65) return "#10b981";
  if (score >= 40) return "#f59e0b";
  return "#ef4444";
};

// ── Animated circular ring ─────────────────────────────────────────────────────
function ScoreRing({ score, grade }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const ref = useRef(null);
  const color = ringColor(score);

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
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg viewBox="0 0 130 130" className="w-28 h-28 -rotate-90">
          <circle cx="65" cy="65" r={r} fill="none" stroke="#1e293b" strokeWidth={10} />
          <circle
            ref={ref}
            cx="65" cy="65" r={r}
            fill="none" stroke={color} strokeWidth={10}
            strokeDasharray={circ}
            strokeDashoffset={circ}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-white">{score}%</span>
          <span className="text-[10px] text-slate-400">JD Match</span>
        </div>
      </div>
      <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${gradeColor(grade)}`}>
        Grade {grade}
      </span>
    </div>
  );
}

// ── Skill pill ─────────────────────────────────────────────────────────────────
function Pill({ children, variant }) {
  const styles = {
    matched: "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30",
    missing: "bg-red-500/10 text-red-300 border border-red-500/30",
    extra:   "bg-indigo-500/10 text-indigo-300 border border-indigo-500/30",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium m-0.5 ${styles[variant]}`}>
      {children}
    </span>
  );
}

// ── Main panel ─────────────────────────────────────────────────────────────────
export default function JDMatchPanel({ data }) {
  const { jd_match_score, jd_grade, jd_matched = [], jd_missing = [], jd_extra = [], jd_word_count } = data;

  return (
    <div className="glass p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Job Description Match</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compared your resume against the pasted JD ({jd_word_count} words)
          </p>
        </div>
        <ScoreRing score={jd_match_score} grade={jd_grade} />
      </div>

      {/* Three-column skill breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Matched */}
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
              You Have ({jd_matched.length})
            </span>
          </div>
          <div className="flex flex-wrap">
            {jd_matched.length > 0
              ? jd_matched.map((s) => <Pill key={s} variant="matched">{s}</Pill>)
              : <span className="text-slate-500 text-xs">None matched</span>}
          </div>
        </div>

        {/* Missing */}
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-4 h-4 text-red-400" />
            <span className="text-xs font-bold text-red-300 uppercase tracking-wider">
              You're Missing ({jd_missing.length})
            </span>
          </div>
          <div className="flex flex-wrap">
            {jd_missing.length > 0
              ? jd_missing.map((s) => <Pill key={s} variant="missing">{s}</Pill>)
              : <span className="text-slate-500 text-xs">Nothing missing 🎉</span>}
          </div>
        </div>

        {/* Extra / Bonus */}
        <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Star className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
              Bonus Skills ({jd_extra.length})
            </span>
          </div>
          <div className="flex flex-wrap">
            {jd_extra.length > 0
              ? jd_extra.map((s) => <Pill key={s} variant="extra">{s}</Pill>)
              : <span className="text-slate-500 text-xs">—</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
