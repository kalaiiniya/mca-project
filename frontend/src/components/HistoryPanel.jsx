import { useEffect, useState } from "react";
import axios from "axios";
import { Trash2, Clock, FileText, RefreshCw, ChevronRight } from "lucide-react";

const scoreColor = (s) =>
  s >= 70 ? "text-emerald-400" : s >= 40 ? "text-amber-400" : "text-red-400";

const scoreBg = (s) =>
  s >= 70
    ? "bg-emerald-500/10 border-emerald-500/30"
    : s >= 40
    ? "bg-amber-500/10 border-amber-500/30"
    : "bg-red-500/10 border-red-500/30";

export default function HistoryPanel({ onRestore }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleFilter, setRoleFilter] = useState("");
  const [roles, setRoles] = useState([]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params = roleFilter ? { role: roleFilter, limit: 50 } : { limit: 50 };
      const { data } = await axios.get("/api/history", { params });
      setHistory(data.history);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // load roles for filter dropdown
    axios.get("/api/roles").then((r) => setRoles(r.data.roles)).catch(() => {});
    fetchHistory();
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [roleFilter]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/history/${id}`);
      setHistory((prev) => prev.filter((r) => r.id !== id));
    } catch {
      alert("Failed to delete.");
    }
  };

  return (
    <div className="glass p-5 space-y-4 animate-fade-in">
      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-200">Analysis History</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 font-medium">
            {history.length} record{history.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Role filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-sm glass border border-slate-700 rounded-lg px-3 py-1.5 text-slate-300 bg-transparent focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="" className="bg-slate-800">All Roles</option>
            {roles.map((r) => (
              <option key={r} value={r} className="bg-slate-800">{r}</option>
            ))}
          </select>

          {/* Refresh */}
          <button
            onClick={fetchHistory}
            className="p-1.5 rounded-lg border border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500 transition-all"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Empty state */}
      {!loading && history.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No analyses yet. Upload a resume to get started.</p>
        </div>
      )}

      {/* Records */}
      <div className="space-y-2">
        {history.map((record) => (
          <div
            key={record.id}
            className="flex items-center gap-4 p-4 rounded-xl border border-slate-700/50 bg-slate-800/30 hover:bg-slate-800/60 transition-all group"
          >
            {/* Score badge */}
            <div
              className={`shrink-0 w-14 h-14 rounded-xl border flex flex-col items-center justify-center ${scoreBg(record.resume_score)}`}
            >
              <span className={`text-lg font-black ${scoreColor(record.resume_score)}`}>
                {record.resume_score}%
              </span>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-slate-200 truncate max-w-xs">
                  {record.filename}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                  {record.role}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {record.matched_skills.length}/{record.total_required} skills matched ·{" "}
                {record.created_at}
              </p>

              {/* Skill preview pills */}
              <div className="flex flex-wrap gap-1 mt-2">
                {record.matched_skills.slice(0, 4).map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    {s}
                  </span>
                ))}
                {record.missing_skills.slice(0, 3).map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-300 border border-red-500/20">
                    {s}
                  </span>
                ))}
                {record.matched_skills.length + record.missing_skills.length > 7 && (
                  <span className="text-xs text-slate-500">
                    +{record.matched_skills.length + record.missing_skills.length - 7} more
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {onRestore && (
                <button
                  onClick={() => onRestore(record)}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/40 transition-all opacity-0 group-hover:opacity-100"
                  title="View details"
                >
                  View <ChevronRight className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={() => handleDelete(record.id)}
                className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
