import React from 'react';
import { Lock, Unlock, Zap, ChevronRight } from 'lucide-react';

export default function SkillTechTree({ matched = [], missing = [], dependencies = {} }) {
  // Standardize case to avoid matching issues
  const matchedSet = new Set(matched.map(s => s.toLowerCase()));
  const allSkills = [...new Set([...matched, ...missing])];
  
  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-slate-800 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Zap className="text-yellow-400 w-5 h-5 fill-yellow-400" />
          Skill Progression Tree
        </h3>
        <div className="flex gap-4 text-[10px] font-bold uppercase tracking-wider">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <div className="w-2 h-2 rounded-full bg-emerald-500" /> Unlocked
          </div>
          <div className="flex items-center gap-1.5 text-indigo-400">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" /> Ready
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <div className="w-2 h-2 rounded-full bg-slate-700" /> Locked
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allSkills.map(skill => {
          const lowerSkill = skill.toLowerCase();
          const isUnlocked = matchedSet.has(lowerSkill);
          
          // Get dependencies for this skill
          const skillDeps = dependencies[skill] || [];
          const hasDeps = skillDeps.length > 0;
          
          // A skill is "Ready" if it's not unlocked but all its dependencies are
          const canUnlock = hasDeps && !isUnlocked && skillDeps.every(d => matchedSet.has(d.toLowerCase()));
          
          return (
            <div 
              key={skill}
              className={`relative p-4 rounded-xl border transition-all duration-300 group ${
                isUnlocked 
                  ? "bg-emerald-500/5 border-emerald-500/30 hover:bg-emerald-500/10" 
                  : canUnlock 
                    ? "bg-indigo-500/5 border-indigo-500/40 border-dashed animate-pulse-slow cursor-help" 
                    : "bg-slate-800/10 border-slate-800/50 opacity-60 grayscale hover:grayscale-0 hover:opacity-100"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`text-sm font-black tracking-tight ${isUnlocked ? "text-emerald-400" : canUnlock ? "text-indigo-300" : "text-slate-400"}`}>
                  {skill}
                </span>
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                  isUnlocked ? "bg-emerald-500/20" : canUnlock ? "bg-indigo-500/20" : "bg-slate-800"
                }`}>
                  {isUnlocked ? (
                    <Unlock className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Lock className={`w-3 h-3 ${canUnlock ? "text-indigo-400" : "text-slate-600"}`} />
                  )}
                </div>
              </div>
              
              {hasDeps ? (
                <div className="space-y-1.5">
                  <p className="text-[9px] uppercase font-black text-slate-600">Prerequisites</p>
                  <div className="flex flex-wrap gap-1">
                    {skillDeps.map(dep => (
                      <div 
                        key={dep} 
                        className={`flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-md font-bold ${
                          matchedSet.has(dep.toLowerCase()) 
                            ? "bg-emerald-500/10 text-emerald-500" 
                            : "bg-slate-800 text-slate-500"
                        }`}
                      >
                        {matchedSet.has(dep.toLowerCase()) && <ChevronRight className="w-2 h-2" />}
                        {dep}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-[26px] flex items-center">
                  <p className="text-[9px] text-slate-600 italic">Foundation Skill</p>
                </div>
              )}

              {canUnlock && (
                <div className="absolute -bottom-2 right-4 px-2 py-0.5 bg-indigo-600 text-white text-[8px] font-black rounded-full shadow-lg">
                  READY TO LEVEL UP
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
