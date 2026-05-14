import { useEffect, useState } from "react";
import axios from "axios";
import { TrendingUp, Loader2 } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-xl p-3 text-xs shadow-xl">
      <p className="text-slate-300 font-semibold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: <span className="text-white">{p.value}%</span>
        </p>
      ))}
    </div>
  );
};

export default function TrendChart({ role }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/api/trend", { params: { limit: 10, role: role || undefined } })
      .then(res => setData(res.data.trend))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [role]);

  if (loading) return (
    <div className="glass p-6 flex items-center justify-center h-48">
      <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
    </div>
  );

  if (!data.length) return (
    <div className="glass p-6 flex flex-col items-center justify-center h-48 text-slate-500">
      <TrendingUp className="w-8 h-8 mb-2 text-slate-600" />
      <p className="text-sm">No trend data yet — analyze more resumes to see your progress!</p>
    </div>
  );

  const avgSkill = Math.round(data.reduce((a, d) => a + (d.resume_score || 0), 0) / data.length);
  const avgAts   = Math.round(data.reduce((a, d) => a + (d.ats_score || 0), 0) / data.length);

  return (
    <div className="glass p-6 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            Score Trend
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Last {data.length} analyses</p>
        </div>
        <div className="flex gap-4 text-center">
          <div>
            <p className="text-xl font-black text-indigo-400">{avgSkill}%</p>
            <p className="text-[10px] text-slate-500">Avg Skill</p>
          </div>
          <div>
            <p className="text-xl font-black text-cyan-400">{avgAts}</p>
            <p className="text-[10px] text-slate-500">Avg ATS</p>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
          <ReferenceLine y={70} stroke="#334155" strokeDasharray="4 4" label={{ value: "Target", fill: "#475569", fontSize: 10 }} />
          <Line
            type="monotone" dataKey="resume_score" name="Skill Score"
            stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1", r: 4 }}
            activeDot={{ r: 6 }} animationDuration={1000}
          />
          <Line
            type="monotone" dataKey="ats_score" name="ATS Score"
            stroke="#06b6d4" strokeWidth={2} dot={{ fill: "#06b6d4", r: 4 }}
            activeDot={{ r: 6 }} animationDuration={1200}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
