import { useEffect, useState } from "react";
import axios from "axios";
import { BarChart2, Loader2, Users, Star, TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from "recharts";

const GRADE_COLORS = { A: "#10b981", B: "#3b82f6", C: "#f59e0b", D: "#f97316", F: "#ef4444" };
const BAR_COLORS   = ["#6366f1","#8b5cf6","#06b6d4","#10b981","#f59e0b","#f472b6","#fb923c","#34d399","#60a5fa","#a78bfa"];

const KPICard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4 flex items-center gap-4">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center`} style={{ background: `${color}20` }}>
      <Icon className="w-5 h-5" style={{ color }} />
    </div>
    <div>
      <p className="text-2xl font-black text-white">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-xl p-3 text-xs shadow-xl">
      <p className="text-slate-300 font-semibold">{label || payload[0]?.name}</p>
      <p className="text-white font-bold mt-1">{payload[0]?.value} {payload[0]?.name === "count" ? "analyses" : ""}</p>
    </div>
  );
};

export default function AnalyticsDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/api/analytics")
      .then(res => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="glass p-8 flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
    </div>
  );

  if (!data || data.total_analyses === 0) return (
    <div className="glass p-8 flex flex-col items-center justify-center h-64 text-slate-500">
      <BarChart2 className="w-10 h-10 mb-3 text-slate-600" />
      <p className="text-sm">No analytics yet — start analyzing resumes to see insights here!</p>
    </div>
  );

  const gradeData = Object.entries(data.grade_distribution || {})
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([grade, count]) => ({ name: grade, value: count, color: GRADE_COLORS[grade] || "#6366f1" }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold gradient-text">Analytics Dashboard</h2>
        <p className="text-slate-400 text-sm mt-1">Insights across all {data.total_analyses} analyses</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Total Analyses"   value={data.total_analyses}   icon={Users}      color="#6366f1" />
        <KPICard label="Avg Skill Score"  value={`${data.avg_resume_score}%`} icon={Star}  color="#10b981" />
        <KPICard label="Avg ATS Score"    value={data.avg_ats_score}    icon={TrendingUp} color="#06b6d4" />
        <KPICard label="Roles Tracked"    value={data.top_roles.length} icon={BarChart2}  color="#f59e0b" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Top Missing Skills */}
        <div className="glass p-5">
          <h3 className="text-sm font-bold text-slate-300 mb-4">Top Missing Skills</h3>
          {data.top_missing_skills.length === 0
            ? <p className="text-slate-500 text-sm">No data yet</p>
            : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.top_missing_skills} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "#64748b", fontSize: 10 }} />
                  <YAxis type="category" dataKey="skill" tick={{ fill: "#94a3b8", fontSize: 10 }} width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {data.top_missing_skills.map((_, i) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
        </div>

        {/* Right column: Role distribution + ATS grade */}
        <div className="space-y-4">

          {/* Role distribution */}
          <div className="glass p-5">
            <h3 className="text-sm font-bold text-slate-300 mb-3">Roles Analyzed</h3>
            <div className="space-y-2">
              {data.top_roles.map((r, i) => {
                const pct = Math.round((r.count / data.total_analyses) * 100);
                return (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 w-32 truncate">{r.role}</span>
                    <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }} />
                    </div>
                    <span className="text-xs text-slate-400 w-6 text-right">{r.count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ATS grade distribution */}
          {gradeData.length > 0 && (
            <div className="glass p-5">
              <h3 className="text-sm font-bold text-slate-300 mb-3">ATS Grade Distribution</h3>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie data={gradeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={50} label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`} labelLine={false}>
                    {gradeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(val) => [`${val} resumes`, "Count"]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
