import { ChevronDown } from "lucide-react";

export default function RoleSelector({ roles, selected, onChange }) {
  return (
    <div className="space-y-3">
      <label
        htmlFor="role-select"
        className="block text-sm font-semibold text-slate-300 tracking-wide uppercase"
      >
        Target Job Role
      </label>
      <div className="relative">
        <select
          id="role-select"
          value={selected}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none glass border border-indigo-500/30 rounded-xl px-4 py-3 pr-10 text-slate-200 bg-navy-800/80 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
        >
          <option value="" disabled className="bg-slate-800">
            — Select a role —
          </option>
          {roles.map((role) => (
            <option key={role} value={role} className="bg-slate-800">
              {role}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400 pointer-events-none" />
      </div>
    </div>
  );
}
