import { useState } from "react";
import axios from "axios";
import ScoreCard from "./ScoreCard";
import SkillBadges from "./SkillBadges";
import SkillMatchChart from "./SkillMatchChart";
import LearningPath from "./LearningPath";
import JDMatchPanel from "./JDMatchPanel";
import InterviewQuestions from "./InterviewQuestions";
import SkillTechTree from "./SkillTechTree";
import { Download, Mail } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// ── Grade → RGB for PDF ────────────────────────────────────────────────────────
const gradeRGB = (grade) => {
  switch (grade) {
    case "A": return [16, 185, 129];
    case "B": return [59, 130, 246];
    case "C": return [245, 158, 11];
    case "D": return [249, 115, 22];
    default:  return [239, 68, 68];
  }
};

// ── PDF Export ─────────────────────────────────────────────────────────────────
function downloadPDF(data) {
  const doc = new jsPDF();
  const now = new Date().toLocaleString();
  let y = 20;

  doc.setFillColor(99, 102, 241);
  doc.rect(0, 0, 210, 14, "F");
  doc.setFontSize(13); doc.setTextColor(255, 255, 255); doc.setFont(undefined, "bold");
  doc.text("ResumeAI — Analysis Report", 14, 9.5);
  doc.setFontSize(8); doc.setFont(undefined, "normal");
  doc.text(`Generated: ${now}`, 210 - 14, 9.5, { align: "right" });
  y = 22;

  doc.setFontSize(11); doc.setTextColor(30, 30, 30); doc.setFont(undefined, "bold");
  doc.text("Resume Overview", 14, y); y += 7;
  doc.setFont(undefined, "normal"); doc.setFontSize(10);
  doc.text(`Target Role:     ${data.role}`, 14, y); y += 6;
  doc.text(`Skill Score:     ${data.resume_score}%   (${data.matched_skills.length} / ${data.total_required} required skills)`, 14, y); y += 6;

  if (data.ats_score != null) {
    const [r, g, b] = gradeRGB(data.ats_grade);
    doc.text(`ATS Score:       ${data.ats_score} / 100`, 14, y);
    doc.setFillColor(r, g, b); doc.setTextColor(255, 255, 255); doc.setFontSize(9);
    doc.roundedRect(135, y - 5, 22, 7, 2, 2, "F");
    doc.text(`Grade ${data.ats_grade}`, 146, y - 0.5, { align: "center" });
    doc.setTextColor(30, 30, 30); doc.setFontSize(10); y += 6;
  }
  if (data.jd_match_score != null) {
    const [r, g, b] = gradeRGB(data.jd_grade);
    doc.text(`JD Match Score:  ${data.jd_match_score}%`, 14, y);
    doc.setFillColor(r, g, b); doc.setTextColor(255, 255, 255); doc.setFontSize(9);
    doc.roundedRect(135, y - 5, 22, 7, 2, 2, "F");
    doc.text(`Grade ${data.jd_grade}`, 146, y - 0.5, { align: "center" });
    doc.setTextColor(30, 30, 30); doc.setFontSize(10); y += 6;
  }
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [["Category", "Skills"]],
    body: [
      ["Matched Skills",       data.matched_skills.join(", ") || "None"],
      ["Missing Skills",       data.missing_skills.join(", ") || "None"],
      ["All Extracted Skills", data.extracted_skills.join(", ") || "None"],
    ],
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: [99, 102, 241] },
    columnStyles: { 0: { cellWidth: 45, fontStyle: "bold" } },
  });
  y = doc.lastAutoTable.finalY + 10;

  if (data.ats_breakdown && Object.keys(data.ats_breakdown).length > 0) {
    doc.setFontSize(11); doc.setFont(undefined, "bold");
    doc.text("ATS Score Breakdown", 14, y); y += 4;
    autoTable(doc, {
      startY: y,
      head: [["Category", "Score / 100"]],
      body: Object.entries(data.ats_breakdown).map(([k, v]) => [
        k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()), `${v}`,
      ]),
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [79, 70, 229] },
      columnStyles: { 0: { cellWidth: 60 } },
    });
    y = doc.lastAutoTable.finalY + 6;
  }

  if (data.ats_feedback?.length > 0) {
    doc.setFontSize(11); doc.setFont(undefined, "bold");
    doc.text("ATS Improvement Tips", 14, y); y += 5;
    doc.setFont(undefined, "normal"); doc.setFontSize(9); doc.setTextColor(60, 60, 60);
    data.ats_feedback.forEach(tip => {
      const lines = doc.splitTextToSize(`→ ${tip}`, 182);
      if (y + lines.length * 5 > 280) { doc.addPage(); y = 20; }
      doc.text(lines, 14, y); y += lines.length * 5 + 2;
    });
    doc.setTextColor(30, 30, 30); y += 4;
  }

  if (data.jd_match_score != null) {
    if (y + 20 > 270) { doc.addPage(); y = 20; }
    doc.setFontSize(11); doc.setFont(undefined, "bold");
    doc.text("Job Description Match", 14, y); y += 4;
    autoTable(doc, {
      startY: y,
      head: [["Category", "Skills"]],
      body: [
        ["JD Skills You Have",  (data.jd_matched || []).join(", ") || "None"],
        ["JD Skills Missing",   (data.jd_missing || []).join(", ") || "None"],
        ["Bonus Skills",        (data.jd_extra || []).join(", ") || "None"],
      ],
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [6, 182, 212] },
      columnStyles: { 0: { cellWidth: 45, fontStyle: "bold" } },
    });
    y = doc.lastAutoTable.finalY + 10;
  }

  // Interview Questions
  if (data.interview_questions?.length > 0) {
    if (y + 20 > 270) { doc.addPage(); y = 20; }
    doc.setFontSize(11); doc.setFont(undefined, "bold");
    doc.text("Interview Prep Questions", 14, y); y += 4;
    const qRows = data.interview_questions.flatMap(g =>
      g.questions.map(q => [`${g.skill} (${q.difficulty})`, q.question])
    );
    autoTable(doc, {
      startY: y,
      head: [["Skill / Level", "Question"]],
      body: qRows,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [139, 92, 246] },
      columnStyles: { 0: { cellWidth: 45 } },
    });
    y = doc.lastAutoTable.finalY + 10;
  }

  const learningRows = Object.entries(data.learning_path || {}).map(([skill, resources]) => [
    skill, (resources || []).map(r => r.title).join(" | ") || "—",
  ]);
  if (learningRows.length > 0) {
    if (y + 20 > 270) { doc.addPage(); y = 20; }
    doc.setFontSize(11); doc.setFont(undefined, "bold");
    doc.text("Learning Path Recommendations", 14, y); y += 4;
    autoTable(doc, {
      startY: y,
      head: [["Skill Gap", "Recommended Resources"]],
      body: learningRows,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [16, 185, 129] },
    });
  }

  doc.save(`resumeai-report-${data.role.replace(/\s+/g, "-").toLowerCase()}.pdf`);
}

// ── Email button — mailto: approach (zero setup, opens default email app) ──────
function EmailButton({ data }) {
  const handleEmail = () => {
    const subject = encodeURIComponent(
      `ResumeAI Report — ${data.role} (${data.resume_score}% Skill Match)`
    );

    const missing = (data.missing_skills || []).join(", ") || "None";
    const matched = (data.matched_skills || []).join(", ") || "None";
    const ats     = data.ats_score != null ? `${data.ats_score}/100 (Grade ${data.ats_grade})` : "N/A";
    const jd      = data.jd_match_score != null ? `${data.jd_match_score}% (Grade ${data.jd_grade})` : "Not tested";

    const body = encodeURIComponent(
`Hi,

Here is my ResumeAI analysis summary:

━━━ SCORES ━━━━━━━━━━━━━━━━━━━━━━━━━━
Target Role   : ${data.role}
Skill Score   : ${data.resume_score}% (${(data.matched_skills || []).length}/${data.total_required} skills matched)
ATS Score     : ${ats}
JD Match      : ${jd}

━━━ SKILLS ━━━━━━━━━━━━━━━━━━━━━━━━━━
Matched Skills : ${matched}

Missing Skills : ${missing}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generated by ResumeAI — AI-powered Resume Analyzer
Powered by Sentence-BERT + spaCy (100% free & open-source)
`
    );

    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <button
      id="email-report-btn"
      onClick={handleEmail}
      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-sm font-semibold transition-all active:scale-95"
      title="Opens your default email app with a pre-filled summary"
    >
      <Mail className="w-4 h-4" />
      Email Report
    </button>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function ResultsDashboard({ data }) {
  const hasJD = data.jd_match_score != null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold gradient-text">Analysis Results</h2>
          <p className="text-slate-400 text-sm mt-1">
            Target Role: <span className="text-indigo-300 font-semibold">{data.role}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            id="download-pdf-btn"
            onClick={() => downloadPDF(data)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all hover:shadow-lg hover:shadow-indigo-500/25 active:scale-95"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
          {data.analysis_id && <EmailButton data={data} />}
        </div>
      </div>

      {/* Score + Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ScoreCard
          score={data.resume_score}
          matched={data.matched_skills.length}
          total={data.total_required}
          atsScore={data.ats_score}
          atsGrade={data.ats_grade}
          atsFeedback={data.ats_feedback || []}
          atsBreakdown={data.ats_breakdown || {}}
        />
        <SkillMatchChart
          matched={data.matched_skills.length}
          missing={data.missing_skills.length}
          extracted={data.extracted_skills.length}
          total={data.total_required}
        />
      </div>

      {hasJD && <JDMatchPanel data={data} />}
      <SkillBadges extracted={data.extracted_skills} matched={data.matched_skills} missing={data.missing_skills} />
      
      {/* 🌲 Skill Tech Tree */}
      <SkillTechTree 
        matched={data.matched_skills} 
        missing={data.missing_skills} 
        dependencies={data.dependencies || {}}
      />

      <InterviewQuestions questions={data.interview_questions || []} />
      <LearningPath learningPath={data.learning_path} />
    </div>
  );
}
