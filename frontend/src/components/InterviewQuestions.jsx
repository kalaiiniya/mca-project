import { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle, Lightbulb } from "lucide-react";

const difficultyStyles = {
  Easy:   "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Hard:   "bg-red-500/15 text-red-300 border-red-500/30",
};

function QuestionCard({ q, index }) {
  const [showHint, setShowHint] = useState(false);
  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4 space-y-2">
      <div className="flex items-start gap-3">
        <span className="text-xs font-bold text-slate-500 mt-0.5 w-5 shrink-0">Q{index + 1}</span>
        <p className="text-sm text-slate-200 leading-relaxed flex-1">{q.question}</p>
        <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${difficultyStyles[q.difficulty] || difficultyStyles.Medium}`}>
          {q.difficulty}
        </span>
      </div>
      <button
        onClick={() => setShowHint(v => !v)}
        className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-400 transition-colors ml-8"
      >
        <Lightbulb className="w-3 h-3" />
        {showHint ? "Hide hint" : "Show hint"}
        {showHint ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {showHint && (
        <p className="ml-8 text-xs text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded-lg px-3 py-2">
          💡 {q.hint}
        </p>
      )}
    </div>
  );
}

function SkillGroup({ group }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-700/50 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-800/30 hover:bg-slate-800/60 transition-colors"
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-indigo-400" />
          <span className="text-sm font-semibold text-slate-200">{group.skill}</span>
          <span className="text-xs text-slate-500">({group.questions.length} questions)</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>
      {open && (
        <div className="p-4 space-y-3 bg-slate-900/20">
          {group.questions.map((q, i) => (
            <QuestionCard key={i} q={q} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function InterviewQuestions({ questions = [] }) {
  if (!questions.length) return null;
  const totalQ = questions.reduce((acc, g) => acc + g.questions.length, 0);

  return (
    <div className="glass p-6 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Interview Prep Questions</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {totalQ} questions across {questions.length} skill gaps — click a skill to expand
          </p>
        </div>
        <div className="flex gap-2 text-[10px]">
          {["Easy", "Medium", "Hard"].map(d => (
            <span key={d} className={`px-2 py-0.5 rounded-full border font-bold ${difficultyStyles[d]}`}>{d}</span>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        {questions.map((group, i) => (
          <SkillGroup key={i} group={group} />
        ))}
      </div>
    </div>
  );
}
