import { useEffect, useState } from "react";
import axios from "axios";
import { Brain, Loader2, AlertTriangle, Sparkles, History, Upload, BarChart2, Link as LinkIcon } from "lucide-react";
import UploadSection from "./components/UploadSection";
import RoleSelector from "./components/RoleSelector";
import ResultsDashboard from "./components/ResultsDashboard";
import HistoryPanel from "./components/HistoryPanel";
import TrendChart from "./components/TrendChart";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import BattleArena from "./components/BattleArena";
import { Swords } from "lucide-react";

const TABS = [
  { id: "analyze",   label: "Analyze",   icon: Upload    },
  { id: "history",   label: "History",   icon: History   },
  { id: "analytics", label: "Analytics", icon: BarChart2 },
  { id: "battle",    label: "Battle",    icon: Swords    },
];

export default function App() {
  const [tab, setTab]         = useState("analyze");
  const [file, setFile]       = useState(null);
  const [role, setRole]       = useState("");
  const [jdText, setJdText]   = useState("");
  const [roles, setRoles]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError]     = useState("");
  const [historyKey, setHistoryKey] = useState(0);
  const [jobUrl, setJobUrl] = useState("");
  const [scraping, setScraping] = useState(false);

  useEffect(() => {
    axios.get("/api/roles")
      .then(res => setRoles(res.data.roles))
      .catch(() => setError("Could not connect to backend. Is the server running?"));
  }, []);

  const handleAnalyze = async () => {
    if (!file) { setError("Please upload a resume file."); return; }
    if (!role) { setError("Please select a target role."); return; }
    setError(""); setResults(null); setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("role", role);
    if (jdText.trim()) formData.append("jd_text", jdText);

    try {
      const { data } = await axios.post("/api/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResults(data);
      setHistoryKey(k => k + 1);
    } catch (err) {
      setError(err?.response?.data?.detail || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null); setRole(""); setJdText(""); setResults(null); setError(""); setJobUrl("");
  };

  const handleScrape = async () => {
    if (!jobUrl) { setError("Please enter a job URL."); return; }
    setError(""); setScraping(true);
    const formData = new FormData();
    formData.append("url", jobUrl);
    try {
      const { data } = await axios.post("/api/scrape", formData);
      setJdText(data.description);
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not scrape job. Please paste manually.");
    } finally {
      setScraping(false);
    }
  };

  const handleRestore = (record) => {
    setResults({
      role:                record.role,
      resume_score:        record.resume_score,
      total_required:      record.total_required,
      extracted_skills:    record.extracted_skills,
      matched_skills:      record.matched_skills,
      missing_skills:      record.missing_skills,
      learning_path:       Object.fromEntries((record.missing_skills || []).map(s => [s, []])),
      interview_questions: [],
      analysis_id:         record.id,
      ats_score:           record.ats_score,
      ats_grade:           record.ats_grade,
      ats_feedback:        record.ats_feedback  || [],
      ats_breakdown:       record.ats_breakdown || {},
      jd_match_score:      record.jd_match_score,
      jd_grade:            record.jd_grade,
      jd_matched:          record.jd_matched || [],
      jd_missing:          record.jd_missing || [],
      jd_extra:            record.jd_extra   || [],
    });
    setTab("analyze");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-navy-950 px-4 py-10">
      {/* Background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Brain className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl font-black gradient-text tracking-tight">ResumeAI</h1>
          </div>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            AI-powered resume analyzer with{" "}
            <span className="text-indigo-300 font-medium">ATS scoring</span>,{" "}
            <span className="text-cyan-300 font-medium">JD matching</span> and{" "}
            <span className="text-purple-300 font-medium">interview prep</span>
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Powered by Sentence-BERT + spaCy · 100% free &amp; open-source</span>
          </div>
        </header>

        {/* Tabs */}
        <div className="flex gap-1 p-1 glass rounded-2xl w-fit mx-auto border border-indigo-500/15">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              id={`tab-${id}`}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
                tab === id
                  ? "bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* ── Analyze Tab ───────────────────────────────────────────────────── */}
        {tab === "analyze" && (
          <>
            <div className="glass border-pulse p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <UploadSection file={file} onFileChange={setFile} />
                <RoleSelector roles={roles} selected={role} onChange={setRole} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">Job Description</span>
                  <span className="text-xs font-normal text-slate-500">(optional — paste to get JD match score)</span>
                </label>

                {/* 🔗 URL Scraper Input */}
                <div className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={jobUrl}
                      onChange={e => setJobUrl(e.target.value)}
                      placeholder="Paste LinkedIn Job URL..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/70 transition-all"
                    />
                  </div>
                  <button
                    onClick={handleScrape}
                    disabled={scraping || !jobUrl}
                    className="px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 text-xs font-bold rounded-xl border border-indigo-500/30 transition-all disabled:opacity-30 flex items-center gap-2 whitespace-nowrap"
                  >
                    {scraping ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    {scraping ? "Scraping..." : "Auto-Fill from Link"}
                  </button>
                </div>

                <textarea
                  id="jd-textarea"
                  value={jdText}
                  onChange={e => setJdText(e.target.value)}
                  placeholder="Paste the job description here to compare your resume against it..."
                  rows={5}
                  className="w-full rounded-xl bg-slate-800/50 border border-slate-700 text-slate-200 text-sm px-4 py-3 placeholder-slate-600 focus:outline-none focus:border-indigo-500/70 focus:ring-1 focus:ring-indigo-500/30 resize-none transition-all"
                />
              </div>

              {error && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  id="analyze-btn"
                  onClick={handleAnalyze}
                  disabled={loading || !file || !role}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 active:scale-[0.98]"
                >
                  {loading ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing resume...</>
                  ) : (
                    <><Brain className="w-5 h-5" /> Analyze Resume</>
                  )}
                </button>
                {results && (
                  <button id="reset-btn" onClick={handleReset}
                    className="px-5 py-3 rounded-xl border border-slate-600 text-slate-400 hover:text-slate-200 hover:border-slate-400 transition-all text-sm font-medium">
                    Reset
                  </button>
                )}
              </div>
            </div>

            {results && <ResultsDashboard data={results} />}
          </>
        )}

        {/* ── History Tab ───────────────────────────────────────────────────── */}
        {tab === "history" && (
          <div className="space-y-6">
            <TrendChart />
            <HistoryPanel key={historyKey} onRestore={handleRestore} />
          </div>
        )}

        {/* ── Analytics Tab ─────────────────────────────────────────────────── */}
        {tab === "analytics" && <AnalyticsDashboard />}

        {/* ── Battle Tab ────────────────────────────────────────────────────── */}
        {tab === "battle" && <BattleArena />}

        <footer className="text-center text-xs text-slate-600 pb-4">
          Built with FastAPI · spaCy · Sentence-BERT · PostgreSQL · React · Tailwind CSS · All open-source
        </footer>
      </div>
    </div>
  );
}
