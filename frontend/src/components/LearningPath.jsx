import { useState } from "react";
import { ChevronDown, ExternalLink, PlayCircle, BookOpen, Code2 } from "lucide-react";

const PLATFORM_STYLES = {
  YouTube: { icon: PlayCircle, color: "text-red-400", bg: "bg-red-500/10" },
  Coursera: { icon: BookOpen, color: "text-blue-400", bg: "bg-blue-500/10" },
  "Official Docs": { icon: Code2, color: "text-purple-400", bg: "bg-purple-500/10" },
  Kaggle: { icon: BookOpen, color: "text-cyan-400", bg: "bg-cyan-500/10" },
  Udacity: { icon: BookOpen, color: "text-orange-400", bg: "bg-orange-500/10" },
};

function ResourceCard({ res }) {
  const style = PLATFORM_STYLES[res.platform] || { icon: BookOpen, color: "text-slate-400", bg: "bg-slate-700/30" };
  const Icon = style.icon;

  return (
    <a
      href={res.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`resource-card flex items-start gap-3 p-3 rounded-lg border border-slate-700/50 ${style.bg} hover:border-cyan-500/40`}
    >
      <div className={`mt-0.5 shrink-0 ${style.color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-200 leading-snug line-clamp-2">{res.title}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-xs font-semibold ${style.color}`}>{res.platform}</span>
          {res.duration && (
            <>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-500">{res.duration}</span>
            </>
          )}
        </div>
      </div>
      <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-1" />
    </a>
  );
}

function SkillPanel({ skill, resources }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-slate-700/50 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-800/50 transition-colors text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
          <span className="font-semibold text-slate-200">{skill}</span>
          <span className="text-xs text-slate-500 ml-1">{resources.length} resource{resources.length !== 1 ? "s" : ""}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-2 border-t border-slate-700/50 pt-3">
          {resources.map((res, i) => (
            <ResourceCard key={i} res={res} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function LearningPath({ learningPath }) {
  const entries = Object.entries(learningPath);
  if (entries.length === 0) {
    return (
      <div className="glass p-6 text-center animate-fade-in">
        <p className="text-emerald-400 font-semibold text-lg">🎉 No skill gaps found!</p>
        <p className="text-slate-400 text-sm mt-1">Your resume matches all required skills for this role.</p>
      </div>
    );
  }

  return (
    <div className="glass p-5 space-y-3 animate-slide-up">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-slate-200">📚 Learning Path</h3>
        <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/25 font-medium">
          {entries.length} skill{entries.length !== 1 ? "s" : ""} to learn
        </span>
      </div>
      <p className="text-slate-400 text-sm">Click a skill to expand free learning resources:</p>
      <div className="space-y-2">
        {entries.map(([skill, resources]) => (
          <SkillPanel key={skill} skill={skill} resources={resources} />
        ))}
      </div>
    </div>
  );
}
