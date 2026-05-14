const BADGE_STYLES = {
  matched: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  missing: "bg-red-500/15 text-red-300 border border-red-500/30",
  extracted: "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30",
};

function Badge({ label, type }) {
  return (
    <span className={`skill-badge inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${BADGE_STYLES[type]}`}>
      {label}
    </span>
  );
}

function Section({ title, skills, type, emptyText }) {
  return (
    <div className="glass p-5 space-y-3 animate-slide-up">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-200">{title}</h3>
        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 font-medium">
          {skills.length}
        </span>
      </div>
      {skills.length === 0 ? (
        <p className="text-slate-500 text-sm italic">{emptyText}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <Badge key={s} label={s} type={type} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SkillBadges({ extracted, matched, missing }) {
  return (
    <div className="space-y-4">
      <Section title="✅ Matched Skills" skills={matched} type="matched" emptyText="No required skills matched." />
      <Section title="⚠️ Missing Skills" skills={missing} type="missing" emptyText="All required skills are present!" />
      <Section title="🔍 All Extracted Skills" skills={extracted} type="extracted" emptyText="No skills detected." />
    </div>
  );
}
