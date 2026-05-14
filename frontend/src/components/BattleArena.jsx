import { useState, useEffect } from "react";
import axios from "axios";
import { Swords, Trophy, Upload, User, Loader2, AlertTriangle, ChevronRight, CheckCircle2 } from "lucide-react";

// Helper component for player cards in the result view
const PlayerResultCard = ({ player, isWinner, totalRequired }) => {
  const totalScore = player.resume_score + player.ats_score;
  const gradeColors = { A: "#10b981", B: "#3b82f6", C: "#f59e0b", D: "#f97316", F: "#ef4444" };
  const gradeColor = gradeColors[player.ats_grade] || "#6366f1";

  return (
    <div className={`relative p-6 rounded-2xl border-2 transition-all duration-500 ${
      isWinner 
        ? "bg-indigo-900/20 border-indigo-500 shadow-[0_0_30px_-5px_rgba(99,102,241,0.3)] scale-[1.02] z-10" 
        : "bg-slate-800/40 border-slate-700/50 opacity-80"
    }`}>
      {isWinner && (
        <div className="absolute -top-4 -right-4 w-12 h-12 bg-gradient-to-br from-amber-300 to-amber-500 rounded-full flex items-center justify-center shadow-lg transform rotate-12">
          <Trophy className="w-6 h-6 text-amber-900" />
        </div>
      )}
      
      <h3 className="text-2xl font-black text-white flex items-center gap-2 mb-4">
        {player.name}
        {isWinner && <span className="text-xs px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded-full font-bold uppercase tracking-wider">Winner</span>}
      </h3>

      <div className="space-y-4">
        <div className="bg-slate-900/50 rounded-xl p-4 flex justify-between items-center">
          <span className="text-sm font-semibold text-slate-400">Total Score</span>
          <span className="text-3xl font-black" style={{ color: isWinner ? "#818cf8" : "#94a3b8" }}>
            {totalScore}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-900/30 rounded-xl p-3 text-center border border-slate-700/50">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Skill Match</p>
            <p className="text-xl font-bold text-slate-200">{player.resume_score}%</p>
            <p className="text-xs text-slate-500 mt-1">{player.matched_count} / {totalRequired}</p>
          </div>
          <div className="bg-slate-900/30 rounded-xl p-3 text-center border border-slate-700/50">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">ATS Score</p>
            <p className="text-xl font-bold" style={{ color: gradeColor }}>{player.ats_score}</p>
            <p className="text-xs font-bold mt-1 px-2 py-0.5 rounded-full inline-block" style={{ backgroundColor: `${gradeColor}20`, color: gradeColor }}>
              Grade {player.ats_grade}
            </p>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Top Matched Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {player.matched_skills.slice(0, 5).map((skill, i) => (
              <span key={i} className="px-2 py-1 text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">
                {skill}
              </span>
            ))}
            {player.matched_skills.length > 5 && (
              <span className="px-2 py-1 text-[10px] font-medium bg-slate-800 text-slate-400 rounded-md">
                +{player.matched_skills.length - 5} more
              </span>
            )}
            {player.matched_skills.length === 0 && (
              <span className="text-xs text-slate-500">No skills matched.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function BattleArena() {
  const [roles, setRoles] = useState([]);
  const [role, setRole] = useState("");
  
  const [p1File, setP1File] = useState(null);
  const [p1Name, setP1Name] = useState("Player 1");
  
  const [p2File, setP2File] = useState(null);
  const [p2Name, setP2Name] = useState("Player 2");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    axios.get("/api/roles")
      .then(res => {
        setRoles(res.data.roles);
        if (res.data.roles.length > 0) setRole(res.data.roles[0]);
      })
      .catch(() => setError("Failed to load roles."));
  }, []);

  const handleBattle = async () => {
    if (!p1File || !p2File) {
      setError("Both players must upload a resume!");
      return;
    }
    if (!role) {
      setError("Please select a target role for the battle.");
      return;
    }

    setError("");
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file1", p1File);
    formData.append("name1", p1Name || "Player 1");
    formData.append("file2", p2File);
    formData.append("name2", p2Name || "Player 2");
    formData.append("role", role);

    try {
      const { data } = await axios.post("/api/battle", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(data);
      // Scroll down to results slightly delayed
      setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      }, 100);
    } catch (err) {
      setError(err?.response?.data?.detail || "Battle failed. Check your files.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileDrop = (e, setFile) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith(".pdf") || file.name.endsWith(".docx"))) {
      setFile(file);
    }
  };

  const FileUploader = ({ playerNum, name, setName, file, setFile, colorClass, gradientClass }) => (
    <div className={`glass p-5 flex flex-col gap-4 border-t-4 ${colorClass}`}>
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${gradientClass}`}>
          <User className="w-4 h-4 text-white" />
        </div>
        <input 
          type="text" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={`Player ${playerNum} Name`}
          className="bg-transparent border-b border-slate-700 text-lg font-bold text-white focus:outline-none focus:border-indigo-500 w-full pb-1"
        />
      </div>

      <div 
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => handleFileDrop(e, setFile)}
        className={`flex-1 border-2 border-dashed ${file ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-700 hover:border-indigo-500/50 hover:bg-indigo-500/5'} rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all`}
        onClick={() => document.getElementById(`battle-file-${playerNum}`).click()}
      >
        <input 
          type="file" 
          id={`battle-file-${playerNum}`} 
          className="hidden" 
          accept=".pdf,.docx"
          onChange={(e) => {
            if (e.target.files[0]) setFile(e.target.files[0]);
          }}
        />
        {file ? (
          <>
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-3" />
            <p className="text-emerald-300 font-semibold text-sm truncate max-w-full px-2">{file.name}</p>
            <p className="text-emerald-500/70 text-xs mt-1">Ready for battle</p>
          </>
        ) : (
          <>
            <Upload className="w-10 h-10 text-slate-500 mb-3" />
            <p className="text-slate-300 font-semibold text-sm">Upload Resume</p>
            <p className="text-slate-500 text-xs mt-1">PDF or DOCX</p>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-500 inline-flex items-center gap-3">
          <Swords className="w-8 h-8 text-purple-500" />
          Resume Battle Arena
        </h2>
        <p className="text-slate-400 text-sm max-w-lg mx-auto">
          Upload two resumes and fight for the same job. The AI will analyze both and declare the ultimate winner based on skills and ATS formatting.
        </p>
      </div>

      {/* Target Role Selector */}
      <div className="glass p-4 rounded-2xl max-w-md mx-auto">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
          The Prize: Target Role
        </label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 appearance-none text-center font-bold"
        >
          {roles.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* Uploaders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        <FileUploader 
          playerNum={1} name={p1Name} setName={setP1Name} file={p1File} setFile={setP1File} 
          colorClass="border-rose-500" gradientClass="bg-gradient-to-br from-rose-500 to-orange-500"
        />
        
        {/* VS Badge */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-slate-900 border-4 border-slate-800 rounded-full flex items-center justify-center z-10 hidden md:flex shadow-2xl">
          <span className="text-xl font-black italic text-slate-400">VS</span>
        </div>

        <FileUploader 
          playerNum={2} name={p2Name} setName={setP2Name} file={p2File} setFile={setP2File} 
          colorClass="border-indigo-500" gradientClass="bg-gradient-to-br from-indigo-500 to-blue-500"
        />
      </div>

      {error && (
        <div className="flex items-center justify-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm font-semibold max-w-md mx-auto text-center">
          <AlertTriangle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Fight Button */}
      <div className="text-center">
        <button
          onClick={handleBattle}
          disabled={loading || !p1File || !p2File}
          className="relative group inline-flex items-center justify-center gap-3 px-10 py-4 rounded-full font-black text-xl text-white bg-slate-800 border border-slate-700 hover:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative flex items-center gap-2">
            {loading ? (
              <><Loader2 className="w-6 h-6 animate-spin" /> SIMULATING BATTLE...</>
            ) : (
              <><Swords className="w-6 h-6" /> START BATTLE</>
            )}
          </div>
        </button>
      </div>

      {/* Battle Results */}
      {result && (
        <div className="mt-12 space-y-8 animate-fade-in-up">
          <div className="text-center space-y-2">
            <h3 className="text-4xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] uppercase tracking-tight">
              {result.winner === "Tie" ? "It's a Tie!" : `${result.winner} Wins!`}
            </h3>
            <p className="text-purple-400 font-semibold text-sm">Target Role: {result.role}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            <PlayerResultCard 
              player={result.player1} 
              isWinner={result.winner === result.player1.name} 
              totalRequired={result.total_required}
            />
            <PlayerResultCard 
              player={result.player2} 
              isWinner={result.winner === result.player2.name} 
              totalRequired={result.total_required}
            />
          </div>
        </div>
      )}
    </div>
  );
}
