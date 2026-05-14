import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#10b981", "#ef4444", "#94a3b8"];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 text-sm text-slate-200 rounded-lg shadow-lg">
        <span className="font-semibold">{payload[0].name}:</span> {payload[0].value}
      </div>
    );
  }
  return null;
};

export default function SkillMatchChart({ matched, missing, extracted, total }) {
  const unrelated = Math.max(0, extracted - matched);
  const data = [
    { name: "Matched Skills", value: matched },
    { name: "Missing Skills", value: missing },
    { name: "Other Extracted", value: unrelated },
  ].filter((d) => d.value > 0);

  if (data.length === 0) return null;

  return (
    <div className="glass p-5 animate-fade-in">
      <h3 className="font-bold text-slate-200 mb-4">Skill Coverage</h3>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => (
              <span className="text-slate-300 text-xs">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
